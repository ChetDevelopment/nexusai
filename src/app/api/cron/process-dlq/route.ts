import { NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { verifyPaymentByMd5 } from "@/lib/bakong/client";
import { transitionPayment } from "@/lib/payment/state-machine";
import { fulfillOrder } from "@/lib/payment/fulfill";
import { logger } from "@/lib/utils/logger";
import { generateTraceId } from "@/lib/utils/trace";

const MAX_DLQ_RETRIES = 3;

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const supabase = createServiceRoleClient();
    const traceId = generateTraceId();
    const log = logger.child({ traceId, event: "dlq_processing" });

    const { data: dlqItems } = await supabase
      .from("dead_letter_queue")
      .select("*")
      .eq("status", "pending")
      .lt("attempts", MAX_DLQ_RETRIES)
      .order("created_at", { ascending: true })
      .limit(20);

    if (!dlqItems || dlqItems.length === 0) {
      return NextResponse.json({ processed: 0 });
    }

    let resolved = 0;
    let stillFailing = 0;

    for (const item of dlqItems) {
      if (!item.payment_ref) continue;

      try {
        // Try to re-verify the payment
        const { data: txn } = await supabase
          .from("payment_transactions")
          .select("*")
          .eq("payment_ref", item.payment_ref)
          .single();

        if (!txn) {
          await supabase
            .from("dead_letter_queue")
            .update({ status: "ignored", last_error: "Transaction not found" })
            .eq("id", item.id);
          continue;
        }

        // If still pending, check Bakong
        if (txn.status === "pending") {
          const verification = await verifyPaymentByMd5(txn.md5_hash, txn.amount, txn.currency, traceId);

          if (verification.status === "PAID") {
            const transition = await transitionPayment(
              supabase,
              txn.payment_ref,
              "paid",
              { verified_by: "dlq_retry", trace_id: traceId },
              txn.version
            );

            if (transition.success) {
              await fulfillOrder(txn.payment_ref, txn.user_id, verification.bakongTransId, traceId);
              await supabase
                .from("dead_letter_queue")
                .update({ status: "resolved", resolved_at: new Date().toISOString() })
                .eq("id", item.id);
              resolved++;
              continue;
            }
          }
        }

        // If already paid but delivery failed, try fulfilling
        if (txn.status === "paid" || txn.status === "processing") {
          await fulfillOrder(txn.payment_ref, txn.user_id, txn.bakong_trans_id || undefined, traceId);
          await supabase
            .from("dead_letter_queue")
            .update({ status: "resolved", resolved_at: new Date().toISOString() })
            .eq("id", item.id);
          resolved++;
          continue;
        }

        // Increment attempts
        const newAttempts = (item.attempts || 0) + 1;
        if (newAttempts >= MAX_DLQ_RETRIES) {
          await supabase
            .from("dead_letter_queue")
            .update({
              attempts: newAttempts,
              last_error: "Max DLQ retries reached — manual review required",
            })
            .eq("id", item.id);
          stillFailing++;
        } else {
          await supabase
            .from("dead_letter_queue")
            .update({ attempts: newAttempts })
            .eq("id", item.id);
        }
      } catch (err) {
        log.error({ dlqId: item.id, error: (err as Error).message }, "DLQ processing error");
        stillFailing++;
      }
    }

    log.info({ resolved, stillFailing, total: dlqItems.length }, "DLQ processing completed");
    return NextResponse.json({ success: true, resolved, stillFailing, total: dlqItems.length });
  } catch (error) {
    logger.error({ error: (error as Error).message }, "DLQ cron failed");
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
