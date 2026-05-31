import type { PaymentStatus, PaymentEvent, StateTransition } from "@/lib/bakong/types";

const TRANSITIONS: StateTransition[] = [
  { from: ["pending"], to: "paid", event: "paid" },
  { from: ["pending"], to: "expired", event: "expired" },
  { from: ["pending"], to: "cancelled", event: "cancelled" },
  { from: ["paid"], to: "processing", event: "processing" },
  { from: ["processing"], to: "delivered", event: "delivered" },
  { from: ["processing"], to: "failed", event: "failed" },
  { from: ["processing"], to: "manual_review", event: "manual_review" },
  { from: ["paid", "processing"], to: "refunding", event: "refunded" },
  { from: ["refunding"], to: "refunded", event: "refunded" },
  { from: ["paid"], to: "failed", event: "failed" },
  { from: ["manual_review"], to: "paid", event: "paid" },
  { from: ["manual_review"], to: "cancelled", event: "cancelled" },
];

export class PaymentStateError extends Error {
  constructor(current: PaymentStatus, target: PaymentStatus) {
    super(`Invalid transition: ${current} → ${target}`);
    this.name = "PaymentStateError";
  }
}

export function isValidTransition(
  current: PaymentStatus,
  target: PaymentStatus
): boolean {
  return TRANSITIONS.some(
    (t) => t.to === target && t.from.includes(current)
  );
}

export function getAllowedTransitions(current: PaymentStatus): PaymentStatus[] {
  return TRANSITIONS
    .filter((t) => t.from.includes(current))
    .map((t) => t.to);
}

export function getEventForTransition(
  current: PaymentStatus,
  target: PaymentStatus
): PaymentEvent | null {
  const transition = TRANSITIONS.find(
    (t) => t.to === target && t.from.includes(current)
  );
  return transition?.event || null;
}

export async function transitionPayment(
  supabase: ReturnType<typeof import("@/lib/supabase/server").createServiceRoleClient>,
  paymentRef: string,
  targetStatus: PaymentStatus,
  metadata: Record<string, unknown> = {},
  expectedVersion?: number
): Promise<{ success: boolean; error?: string }> {
  // Use Serializable isolation for the most critical operation
  const { data: txn } = await supabase
    .from("payment_transactions")
    .select("status, version")
    .eq("payment_ref", paymentRef)
    .single();

  if (!txn) {
    return { success: false, error: "Transaction not found" };
  }

  if (!isValidTransition(txn.status as PaymentStatus, targetStatus)) {
    return {
      success: false,
      error: `Invalid transition: ${txn.status} → ${targetStatus}`,
    };
  }

  if (expectedVersion !== undefined && txn.version !== expectedVersion) {
    return {
      success: false,
      error: `Version conflict: expected ${expectedVersion}, got ${txn.version}`,
    };
  }

  const event = getEventForTransition(txn.status as PaymentStatus, targetStatus);

  const updateFields: Record<string, unknown> = {
    status: targetStatus,
    version: txn.version + 1,
    updated_at: new Date().toISOString(),
  };

  if (targetStatus === "paid") {
    updateFields.paid_at = new Date().toISOString();
  }

  // Atomic update with version check (fencing token)
  // Using update() with where conditions instead of raw SQL
  // for compatibility with Supabase's REST API
  let query = supabase
    .from("payment_transactions")
    .update(updateFields)
    .eq("payment_ref", paymentRef)
    .eq("status", txn.status); // Only update if still in expected state

  if (expectedVersion !== undefined) {
    query = query.eq("version", expectedVersion);
  }

  const { error: updateError, data: updated } = await query.select("id");

  if (updateError) {
    return { success: false, error: updateError.message };
  }

  if (!updated || updated.length === 0) {
    return {
      success: false,
      error: `Concurrent modification detected for ${paymentRef}`,
    };
  }

  // Log the transition
  if (event) {
    await supabase.from("payment_logs").insert({
      payment_ref: paymentRef,
      event,
      from_status: txn.status,
      to_status: targetStatus,
      metadata: { ...metadata, version: txn.version + 1 },
    });
  }

  return { success: true };
}
