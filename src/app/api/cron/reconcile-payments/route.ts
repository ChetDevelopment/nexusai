import { NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { verifyPaymentByMd5 } from "@/lib/bakong/client";
import { transitionPayment } from "@/lib/payment/state-machine";
import { fulfillOrder } from "@/lib/payment/fulfill";

export const maxDuration = 60;

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceRoleClient();
  const results = {
    scanned: 0,
    paid: 0,
    expired: 0,
    errors: 0,
  };

  // Scan pending transactions that haven't expired yet
  const { data: pending } = await supabase
    .from("payment_transactions")
    .select("*")
    .eq("status", "pending")
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: true })
    .limit(100);

  if (!pending) {
    return NextResponse.json(results);
  }

  results.scanned = pending.length;

  for (const txn of pending) {
    try {
      const verification = await verifyPaymentByMd5(txn.md5_hash, txn.amount);

      if (verification.status === "PAID") {
        const transition = await transitionPayment(
          supabase,
          txn.payment_ref,
          "paid",
          {
            bakong_transaction_id: verification.bakongTransId,
            verified_by: "cron",
          },
          txn.version
        );

        if (transition.success) {
          await fulfillOrder(txn.payment_ref, txn.user_id, verification.bakongTransId);
          results.paid++;
        }
      }
    } catch {
      results.errors++;
    }
  }

  // Expire stale payments
  const { data: stale } = await supabase
    .from("payment_transactions")
    .select("payment_ref, version")
    .eq("status", "pending")
    .lt("expires_at", new Date().toISOString());

  if (stale) {
    for (const txn of stale) {
      const result = await transitionPayment(
        supabase,
        txn.payment_ref,
        "expired",
        { reason: "cron_reconciliation" },
        txn.version
      );
      if (result.success) results.expired++;
    }
  }

  return NextResponse.json(results);
}
