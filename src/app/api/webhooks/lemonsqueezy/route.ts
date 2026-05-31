import { NextResponse } from "next/server";
import { verifyWebhookSignature, parseWebhookEvent } from "@/lib/lemonsqueezy/webhook";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { assignAccount, revokeAccount } from "@/lib/lemonsqueezy/fulfillment";
import { sendAccountReadyEmail, sendPaymentFailedEmail } from "@/lib/resend/emails";
import { logAuditEvent } from "@/lib/security/audit";
import { webhookRateLimit, checkRateLimit } from "@/lib/security/rateLimit";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") || "unknown";

  const rateCheck = await checkRateLimit(`webhook:${ip}`, webhookRateLimit);
  if (!rateCheck.success) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  const payload = await request.text();
  const signature = request.headers.get("x-signature") || "";

  if (!verifyWebhookSignature(payload, signature)) {
    await logAuditEvent({
      action: "admin.action",
      severity: "critical",
      actor_id: null,
      metadata: { error: "Invalid webhook signature" },
      ip_address: ip,
    });
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const parsed = JSON.parse(payload);
  const event = parseWebhookEvent(parsed);
  const supabase = createServiceRoleClient();

  try {
    switch (event.event) {
      case "order_created": {
        const email = event.attributes.user_email as string;
        const { data: user } = await supabase
          .from("users")
          .select("id")
          .eq("email", email)
          .single();

        if (user) {
          await supabase.from("orders").insert({
            user_id: user.id,
            lemonsqueezy_order_id: event.resourceId,
            status: "pending",
            subtotal: Number(event.attributes.subtotal) || 0,
            tax: Number(event.attributes.tax) || 0,
            total: Number(event.attributes.total) || 0,
            currency: (event.attributes.currency as string) || "USD",
            lemonsqueezy_invoice_url: (event.attributes.invoice_url as string) || null,
            metadata: event.attributes,
          });
        }
        break;
      }

      case "order_paid": {
        const email = event.attributes.user_email as string;
        const { data: order } = await supabase
          .from("orders")
          .update({ status: "paid" })
          .eq("lemonsqueezy_order_id", event.resourceId)
          .select("id, user_id")
          .single();

        if (order) {
          const subscriptionId = (event.customData?.subscription_id as string) || null;
          if (subscriptionId) {
            const { data: sub } = await supabase
              .from("subscriptions")
              .select("product_id")
              .eq("id", subscriptionId)
              .single();

            if (sub) {
              const result = await assignAccount(subscriptionId, sub.product_id);
              if (result.success) {
                const { data: user } = await supabase
                  .from("users")
                  .select("email, name")
                  .eq("id", order.user_id)
                  .single();

                if (user) {
                  await sendAccountReadyEmail(
                    user.email,
                    "your subscription",
                    `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/accounts`
                  );
                }
              }
            }
          }
        }
        break;
      }

      case "subscription_created": {
        const email = event.attributes.user_email as string;
        const { data: user } = await supabase
          .from("users")
          .select("id")
          .eq("email", email)
          .single();

        if (user) {
          const { data: product } = await supabase
            .from("products")
            .select("id")
            .limit(1)
            .single();

          const variantId = (event.customData?.variant_id as string) || null;

          await supabase.from("subscriptions").insert({
            user_id: user.id,
            product_id: product?.id || "",
            variant_id: variantId || "",
            status: "active",
            billing_interval: "monthly",
            lemonsqueezy_subscription_id: event.resourceId,
            lemonsqueezy_order_id: String(event.attributes.order_id),
            current_period_start: new Date().toISOString(),
            current_period_end: new Date(
              Date.now() + 30 * 24 * 60 * 60 * 1000
            ).toISOString(),
          });
        }
        break;
      }

      case "subscription_renewed": {
        await supabase
          .from("subscriptions")
          .update({
            current_period_end: new Date(
              Date.now() + 30 * 24 * 60 * 60 * 1000
            ).toISOString(),
            status: "active",
          })
          .eq("lemonsqueezy_subscription_id", event.resourceId);
        break;
      }

      case "subscription_cancelled": {
        await supabase
          .from("subscriptions")
          .update({
            status: "cancelled",
            cancelled_at: new Date().toISOString(),
          })
          .eq("lemonsqueezy_subscription_id", event.resourceId);
        break;
      }

      case "subscription_expired": {
        const { data: sub } = await supabase
          .from("subscriptions")
          .select("id")
          .eq("lemonsqueezy_subscription_id", event.resourceId)
          .single();

        if (sub) {
          await supabase
            .from("subscriptions")
            .update({ status: "expired" })
            .eq("id", sub.id);

          await revokeAccount(sub.id);
        }
        break;
      }

      case "payment_failed": {
        const email = event.attributes.user_email as string;
        await supabase
          .from("subscriptions")
          .update({ status: "past_due" })
          .eq("lemonsqueezy_subscription_id", event.resourceId);

        await sendPaymentFailedEmail(email, "your subscription");
        break;
      }

      case "refund_created": {
        await supabase
          .from("orders")
          .update({ status: "refunded" })
          .eq("lemonsqueezy_order_id", event.resourceId);

        const { data: order } = await supabase
          .from("subscriptions")
          .select("id")
          .eq("lemonsqueezy_order_id", event.resourceId)
          .single();

        if (order) {
          await supabase
            .from("subscriptions")
            .update({ status: "cancelled" })
            .eq("id", order.id);

          await revokeAccount(order.id);
        }
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Webhook processing error:", err);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
