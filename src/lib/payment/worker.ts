import { createServiceRoleClient } from "@/lib/supabase/server";
import { verifyPaymentByMd5 } from "@/lib/bakong/client";
import { transitionPayment } from "@/lib/payment/state-machine";
import { fulfillOrder } from "@/lib/payment/fulfill";
import { logger } from "@/lib/utils/logger";
import { generateTraceId } from "@/lib/utils/trace";
import { moveToDeadLetterQueue } from "@/lib/utils/dead-letter";

const MAX_RETRIES = 5;

async function processPendingPayment(txn: {
  id: string;
  payment_ref: string;
  md5_hash: string;
  amount: number;
  currency: string;
  user_id: string;
  expires_at: string;
  version: number;
  trace_id?: string;
}): Promise<void> {
  const traceId = txn.trace_id || generateTraceId();
  const log = logger.child({ traceId, paymentRef: txn.payment_ref, event: "worker" });

  if (new Date(txn.expires_at) < new Date()) {
    log.info("Expiring stale payment");
    await transitionPayment(
      createServiceRoleClient(),
      txn.payment_ref,
      "expired",
      { reason: "worker_timeout", trace_id: traceId },
      txn.version
    );
    return;
  }

  const supabase = createServiceRoleClient();

  // Check retry count
  const { data: logs } = await supabase
    .from("payment_logs")
    .select("id")
    .eq("payment_ref", txn.payment_ref)
    .eq("event", "poll_verified");

  const attempts = logs?.length || 0;

  if (attempts >= MAX_RETRIES) {
    log.error({ attempts }, "Max retries exceeded — moving to DLQ");
    await moveToDeadLetterQueue({
      paymentRef: txn.payment_ref,
      reason: "max_payment_retries_exceeded",
      attempts,
      context: { trace_id: traceId, amount: txn.amount, md5_prefix: txn.md5_hash.slice(0, 8) },
    });
    return;
  }

  const verification = await verifyPaymentByMd5(txn.md5_hash, txn.amount, txn.currency, traceId);

  if (verification.status === "PAID") {
    log.info({ bakongTransId: verification.bakongTransId }, "Payment confirmed via worker");

    const transition = await transitionPayment(
      supabase,
      txn.payment_ref,
      "paid",
      {
        bakong_transaction_id: verification.bakongTransId,
        verified_by: "worker",
        trace_id: traceId,
      },
      txn.version
    );

    if (transition.success) {
      await fulfillOrder(txn.payment_ref, txn.user_id, verification.bakongTransId, traceId);
    } else {
      log.error({ error: transition.error }, "Worker state transition failed");
    }
  }
}

export async function processPendingPayments(): Promise<{ processed: number; fulfilled: number }> {
  const supabase = createServiceRoleClient();

  const { data: pending } = await supabase
    .from("payment_transactions")
    .select("*")
    .eq("status", "pending")
    .lt("expires_at", new Date(Date.now() + 30 * 60 * 1000).toISOString())
    .order("created_at", { ascending: true })
    .limit(50);

  if (!pending || pending.length === 0) return { processed: 0, fulfilled: 0 };

  let fulfilled = 0;
  for (const txn of pending) {
    await processPendingPayment(txn);
    fulfilled++;
  }

  return { processed: pending.length, fulfilled };
}

export async function expireStalePayments(): Promise<number> {
  const supabase = createServiceRoleClient();

  const { data: expired } = await supabase
    .from("payment_transactions")
    .select("payment_ref, version")
    .eq("status", "pending")
    .lt("expires_at", new Date().toISOString());

  if (!expired) return 0;

  let count = 0;
  for (const txn of expired) {
    const result = await transitionPayment(
      supabase,
      txn.payment_ref,
      "expired",
      { reason: "stale_timeout" },
      txn.version
    );
    if (result.success) count++;
  }

  return count;
}
