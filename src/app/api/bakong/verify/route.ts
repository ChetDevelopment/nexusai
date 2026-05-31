import { NextResponse } from "next/server";
import { getCurrentUser, createServiceRoleClient } from "@/lib/supabase/server";
import { verifyPaymentByMd5 } from "@/lib/bakong/client";
import { transitionPayment } from "@/lib/payment/state-machine";
import { fulfillOrder } from "@/lib/payment/fulfill";
import { apiRateLimit, checkRateLimit } from "@/lib/security/rateLimit";
import { logger } from "@/lib/utils/logger";
import { generateTraceId, getTraceId } from "@/lib/utils/trace";

export async function POST(request: Request) {
  const traceId = getTraceId(request);
  const ip = request.headers.get("x-forwarded-for") || "unknown";
  const log = logger.child({ traceId, ip, event: "verify" });

  const rateCheck = await checkRateLimit(`verify:${ip}`, apiRateLimit);
  if (!rateCheck.success) {
    log.warn("Verify rate limit hit");
    return NextResponse.json({ error: "Too many" }, { status: 429 });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { paymentRef } = await request.json();
    if (!paymentRef) {
      return NextResponse.json({ error: "paymentRef required" }, { status: 400 });
    }

    const supabase = createServiceRoleClient();

    const { data: txn } = await supabase
      .from("payment_transactions")
      .select("*")
      .eq("payment_ref", paymentRef)
      .eq("user_id", user.id)
      .single();

    if (!txn) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }

    if (txn.status === "paid" || txn.status === "delivered") {
      return NextResponse.json({ success: true, status: "PAID", message: "Already confirmed" });
    }

    if (txn.status === "expired") {
      return NextResponse.json({ success: false, status: "EXPIRED", message: "Payment expired" });
    }

    if (new Date(txn.expires_at) < new Date()) {
      await transitionPayment(supabase, paymentRef, "expired", { reason: "timeout" }, txn.version);
      return NextResponse.json({ success: false, status: "EXPIRED", message: "Payment expired" });
    }

    const verification = await verifyPaymentByMd5(txn.md5_hash, txn.amount, txn.currency, traceId);

    if (verification.status === "PAID") {
      const transition = await transitionPayment(
        supabase,
        paymentRef,
        "paid",
        {
          bakong_transaction_id: verification.bakongTransId,
          verified_by: "poll",
          trace_id: traceId,
        },
        txn.version
      );

      if (transition.success) {
        log.info({ paymentRef }, "Payment confirmed via poll — starting fulfillment");
        await fulfillOrder(paymentRef, user.id, verification.bakongTransId, traceId);
      } else {
        log.error({ error: transition.error }, "State transition failed on poll confirm");
      }

      return NextResponse.json({ success: true, status: "PAID", message: "Payment confirmed" });
    }

    return NextResponse.json({
      success: false,
      status: verification.status,
      message: verification.message || "Awaiting payment",
    });
  } catch (error) {
    log.error({ error: (error as Error).message }, "Verify error");
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
