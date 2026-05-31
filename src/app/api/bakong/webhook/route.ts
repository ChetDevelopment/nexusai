import { NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { isIpAllowed, verifyHmacSignature } from "@/lib/bakong/client";
import { transitionPayment } from "@/lib/payment/state-machine";
import { fulfillOrder } from "@/lib/payment/fulfill";
import { acquireLock, releaseLock } from "@/lib/payment/lock";
import { logAuditEvent } from "@/lib/security/audit";
import { webhookRateLimit, checkRateLimit } from "@/lib/security/rateLimit";
import { logger } from "@/lib/utils/logger";
import { generateTraceId } from "@/lib/utils/trace";
import type { BakongWebhookPayload } from "@/lib/bakong/types";

const PAYLOAD_SIZE_LIMIT = 1_000_000;

export async function POST(request: Request) {
  const start = Date.now();
  const traceId = generateTraceId();
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const log = logger.child({ traceId, ip, event: "webhook" });

  // 1. IP Allowlist
  if (!isIpAllowed(ip)) {
    log.warn("Blocked IP — not in allowlist");
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // 2. Rate Limit
  const rateCheck = await checkRateLimit(`webhook:${ip}`, webhookRateLimit);
  if (!rateCheck.success) {
    log.warn("Webhook rate limit hit");
    return NextResponse.json({ error: "Too many" }, { status: 429 });
  }

  // 3. Payload size
  const cl = parseInt(request.headers.get("content-length") || "0", 10);
  if (cl > PAYLOAD_SIZE_LIMIT) {
    log.warn({ contentLength: cl }, "Payload too large");
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }

  // 4. Read raw body, verify signature
  const rawBody = await request.text();
  const signature = request.headers.get("x-bakong-signature") || "";

  if (!verifyHmacSignature(rawBody, signature)) {
    log.warn("Invalid webhook signature");
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const payload: BakongWebhookPayload = JSON.parse(rawBody);
  const webhookLog = log.child({ bakongTransId: payload.bakongTransId });

  const supabase = createServiceRoleClient();

  // 5. Replay protection: DB-level unique constraint
  const { data: existing } = await supabase
    .from("payment_logs")
    .select("id")
    .eq("payment_ref", payload.transactionId)
    .eq("event", "webhook_received")
    .maybeSingle();

  if (existing) {
    webhookLog.info("Duplicate webhook — skipped");
    return NextResponse.json({ received: true, deduplicated: true });
  }

  // Write webhook receipt event (unique constraint prevents double-process)
  await supabase.from("payment_logs").insert({
    payment_ref: payload.transactionId,
    event: "webhook_received",
    from_status: null,
    to_status: "pending",
    metadata: {
      trace_id: traceId,
      bakong_transaction_id: payload.bakongTransId,
      webhook_ip: ip,
    },
  }).catch(() => {
    // Unique constraint hit — duplicate (race condition)
  });

  try {
    // 6. Three-tier order lookup
    let txn = null;

    // Tier 2: Match by payment_ref
    const { data: refMatch } = await supabase
      .from("payment_transactions")
      .select("*")
      .eq("payment_ref", payload.transactionId)
      .single();
    txn = refMatch;

    // Tier 3: Match by amount (fallback)
    if (!txn) {
      const { data: amountMatch } = await supabase
        .from("payment_transactions")
        .select("*")
        .eq("status", "pending")
        .eq("amount", payload.amount)
        .order("created_at", { ascending: false })
        .limit(1)
        .single();
      txn = amountMatch;
    }

    if (!txn) {
      webhookLog.warn({ transactionId: payload.transactionId }, "No matching order");
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const txnLog = webhookLog.child({ paymentRef: txn.payment_ref });

    if (txn.status === "paid" || txn.status === "delivered") {
      txnLog.info("Already processed");
      return NextResponse.json({ received: true, message: "Already processed" });
    }

    // 7. Acquire lock (prevents concurrent webhook + worker + cron)
    const locked = await acquireLock(txn.payment_ref);
    if (!locked) {
      webhookLog.warn("Could not acquire lock — returning 409 for retry");
      return NextResponse.json({ error: "Locked" }, { status: 409 });
    }

    try {
      // Re-read order after lock
      const { data: lockedTxn } = await supabase
        .from("payment_transactions")
        .select("*")
        .eq("payment_ref", txn.payment_ref)
        .single();

      if (!lockedTxn || lockedTxn.status !== "pending") {
        webhookLog.info({ status: lockedTxn?.status }, "Already processed by another path");
        return NextResponse.json({ received: true, message: "Already processed" });
      }

      // 8. Process
      if (payload.status === "SUCCESS") {
        const transition = await transitionPayment(
        supabase,
        txn.payment_ref,
        "paid",
        {
          bakong_transaction_id: payload.bakongTransId,
          verified_by: "webhook",
          trace_id: traceId,
          webhook_ip: ip,
          processing_time_ms: Date.now() - start,
        },
        txn.version
      );

      if (transition.success) {
        await fulfillOrder(txn.payment_ref, txn.user_id, payload.bakongTransId, traceId);

        txnLog.info({ processingTime: Date.now() - start }, "Payment processed via webhook");
      } else {
        txnLog.error({ error: transition.error }, "State transition failed");
      }
    }

    return NextResponse.json({ received: true });
    } finally {
      releaseLock(txn.payment_ref);
    }
  } catch (error) {
    webhookLog.error({ error: (error as Error).message }, "Webhook processing failed");
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }
}
