import { createServiceRoleClient } from "@/lib/supabase/server";
import { logger } from "./logger";

interface DeadLetterEntry {
  paymentRef?: string;
  orderId?: string;
  reason: string;
  lastError?: string;
  attempts?: number;
  context?: Record<string, unknown>;
}

export async function moveToDeadLetterQueue(entry: DeadLetterEntry): Promise<void> {
  const supabase = createServiceRoleClient();

  const { error } = await supabase.from("dead_letter_queue").insert({
    payment_ref: entry.paymentRef || null,
    order_id: entry.orderId || null,
    reason: entry.reason,
    last_error: entry.lastError || null,
    attempts: entry.attempts || 1,
    context: entry.context || {},
    status: "pending",
  });

  if (error) {
    logger.error(
      { error: error.message, ...entry },
      "Failed to insert dead letter entry"
    );
    return;
  }

  logger.error(
    { ...entry, event: "dead_letter" },
    "Order moved to dead letter queue"
  );
}

export async function resolveDeadLetter(
  id: string,
  resolution: "resolved" | "ignored"
): Promise<void> {
  const supabase = createServiceRoleClient();
  await supabase
    .from("dead_letter_queue")
    .update({
      status: resolution,
      resolved_at: new Date().toISOString(),
    })
    .eq("id", id);
}

export async function getDeadLetterCount(): Promise<number> {
  const supabase = createServiceRoleClient();
  const { count } = await supabase
    .from("dead_letter_queue")
    .select("*", { count: "exact", head: true })
    .eq("status", "pending");
  return count || 0;
}
