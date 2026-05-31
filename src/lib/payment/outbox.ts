import { createServiceRoleClient } from "@/lib/supabase/server";
import { fulfillOrder } from "@/lib/payment/fulfill";
import { logger } from "@/lib/utils/logger";

const EVENT_HANDLERS: Record<string, (payload: Record<string, unknown>) => Promise<void>> = {
  ORDER_PAID: async (p) => {
    await fulfillOrder(
      p.paymentRef as string,
      p.userId as string,
      p.bakongTransId as string | undefined,
      p.traceId as string | undefined
    );
  },
  SEND_CONFIRMATION_EMAIL: async (p) => {
    const { sendAccountReadyEmail } = await import("@/lib/resend/emails");
    await sendAccountReadyEmail(
      p.email as string,
      p.productName as string,
      p.dashboardUrl as string
    );
  },
};

export async function enqueueOutboxEvent(
  eventType: string,
  aggregateId: string,
  payload: Record<string, unknown>
): Promise<void> {
  const supabase = createServiceRoleClient();

  const { error } = await supabase.from("outbox").insert({
    event_type: eventType,
    aggregate_id: aggregateId,
    payload,
    status: "pending",
    retry_count: 0,
    max_retries: 5,
  });

  if (error) {
    logger.error({ error: error.message, eventType, aggregateId }, "Failed to enqueue outbox event");
  }
}

export async function processOutboxBatch(batchSize = 20): Promise<number> {
  const supabase = createServiceRoleClient();
  let processed = 0;

  const { data: events } = await supabase
    .from("outbox")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: true })
    .limit(batchSize);

  if (!events || events.length === 0) return 0;

  for (const event of events) {
    const handler = EVENT_HANDLERS[event.event_type];
    if (!handler) {
      logger.error({ event_type: event.event_type }, "No handler for outbox event type");
      await supabase
        .from("outbox")
        .update({ status: "failed", last_error: "No handler registered" })
        .eq("id", event.id);
      continue;
    }

    try {
      await handler(event.payload as Record<string, unknown>);
      await supabase
        .from("outbox")
        .update({ status: "processed", processed_at: new Date().toISOString() })
        .eq("id", event.id);
      processed++;
    } catch (err) {
      const newRetryCount = (event.retry_count || 0) + 1;
      const errorMessage = (err as Error).message;

      if (newRetryCount >= (event.max_retries || 5)) {
        logger.error(
          { event_type: event.event_type, aggregate_id: event.aggregate_id, error: errorMessage, retries: newRetryCount },
          "Outbox event failed permanently"
        );
        await supabase
          .from("outbox")
          .update({ status: "failed", retry_count: newRetryCount, last_error: errorMessage })
          .eq("id", event.id);
      } else {
        logger.warn(
          { event_type: event.event_type, aggregate_id: event.aggregate_id, error: errorMessage, retry: newRetryCount },
          "Outbox event will retry"
        );
        await supabase
          .from("outbox")
          .update({ retry_count: newRetryCount, last_error: errorMessage })
          .eq("id", event.id);
      }
    }
  }

  return processed;
}

export async function enqueueOrderPaidEvents(params: {
  paymentRef: string;
  userId: string;
  bakongTransId?: string;
  traceId?: string;
  email?: string;
  productName?: string;
}): Promise<void> {
  await Promise.all([
    enqueueOutboxEvent("ORDER_PAID", params.paymentRef, {
      paymentRef: params.paymentRef,
      userId: params.userId,
      bakongTransId: params.bakongTransId,
      traceId: params.traceId,
    }),
    ...(params.email
      ? [
          enqueueOutboxEvent("SEND_CONFIRMATION_EMAIL", params.paymentRef, {
            email: params.email,
            productName: params.productName || "your subscription",
            dashboardUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/accounts`,
          }),
        ]
      : []),
  ]);
}
