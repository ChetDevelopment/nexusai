import crypto from "node:crypto";

interface LemonSqueezyWebhookPayload {
  event_name: string;
  data: {
    id: string;
    type: string;
    attributes: Record<string, unknown>;
  };
  meta?: {
    event_name: string;
    custom_data?: Record<string, unknown>;
  };
}

export function verifyWebhookSignature(
  payload: string,
  signature: string
): boolean {
  const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET;
  if (!secret) {
    throw new Error("LEMONSQUEEZY_WEBHOOK_SECRET is not configured");
  }

  const hmac = crypto.createHmac("sha256", secret);
  const digest = hmac.update(payload).digest("hex");

  try {
    return crypto.timingSafeEqual(
      Buffer.from(digest),
      Buffer.from(signature)
    );
  } catch {
    return false;
  }
}

export function parseWebhookEvent(payload: LemonSqueezyWebhookPayload) {
  const { event_name, data, meta } = payload;
  const attributes = data.attributes;

  return {
    event: event_name,
    eventType: event_name.split(".")[0] as
      | "order"
      | "subscription"
      | "payment"
      | "refund",
    eventAction: event_name.split(".")[1] as
      | "created"
      | "paid"
      | "cancelled"
      | "renewed"
      | "expired"
      | "failed",
    resourceId: data.id,
    resourceType: data.type,
    attributes,
    customData: meta?.custom_data,
  };
}

export type WebhookEventType = ReturnType<typeof parseWebhookEvent>;
