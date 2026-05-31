import { createServiceRoleClient } from "@/lib/supabase/server";
import { transitionPayment } from "@/lib/payment/state-machine";
import { assignAccount } from "@/lib/lemonsqueezy/fulfillment";
import { sendAccountReadyEmail } from "@/lib/resend/emails";
import { logAuditEvent } from "@/lib/security/audit";
import { logger } from "@/lib/utils/logger";
import { moveToDeadLetterQueue } from "@/lib/utils/dead-letter";
import { enqueueOutboxEvent } from "@/lib/payment/outbox";

export async function fulfillOrder(
  paymentRef: string,
  userId: string,
  bakongTransId?: string,
  traceId?: string
): Promise<{ success: boolean; error?: string }> {
  const log = logger.child({ paymentRef, userId, traceId, event: "fulfill" });
  const supabase = createServiceRoleClient();

  if (bakongTransId) {
    await supabase
      .from("payment_transactions")
      .update({ bakong_transaction_id: bakongTransId })
      .eq("payment_ref", paymentRef);
  }

  await supabase
    .from("orders")
    .update({ status: "paid", bakong_transaction_id: bakongTransId || null })
    .eq("user_id", userId)
    .filter("metadata->>transaction_id", "eq", paymentRef);

  // Transition to PROCESSING
  const processingTransition = await transitionPayment(
    supabase,
    paymentRef,
    "processing",
    { stage: "fulfillment_started", trace_id: traceId },
    undefined
  );

  if (!processingTransition.success) {
    log.error({ error: processingTransition.error }, "State transition to PROCESSING failed");
    await moveToDeadLetterQueue({
      paymentRef,
      reason: "state_transition_failed",
      lastError: processingTransition.error,
      context: { stage: "processing", traceId },
    });
    return processingTransition;
  }

  // Lookup variant from order metadata
  const { data: order } = await supabase
    .from("orders")
    .select("metadata")
    .eq("user_id", userId)
    .filter("metadata->>transaction_id", "eq", paymentRef)
    .single();

  const variantId = (order?.metadata as Record<string, unknown>)?.variant_id as string;

  if (!variantId) {
    log.error("Missing variant_id in order metadata");
    await transitionPayment(supabase, paymentRef, "manual_review", {
      reason: "missing_variant_id",
      trace_id: traceId,
    });
    return { success: false, error: "Missing variant_id" };
  }

  const { data: variant } = await supabase
    .from("product_variants")
    .select("product_id")
    .eq("id", variantId)
    .single();

  if (!variant) {
    log.error({ variantId }, "Variant not found");
    await moveToDeadLetterQueue({
      paymentRef,
      reason: "variant_not_found",
      lastError: `Variant ${variantId} not found`,
      context: { traceId },
    });
    return { success: false, error: "Variant not found" };
  }

  // Find or create subscription
  const { data: existingSub } = await supabase
    .from("subscriptions")
    .select("id")
    .eq("user_id", userId)
    .eq("product_id", variant.product_id)
    .eq("status", "active")
    .maybeSingle();

  let subId = existingSub?.id;

  if (!subId) {
    const { data: newSub, error: subError } = await supabase
      .from("subscriptions")
      .insert({
        user_id: userId,
        product_id: variant.product_id,
        variant_id: variantId,
        status: "active",
        billing_interval: "monthly",
        current_period_start: new Date().toISOString(),
        current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      })
      .select("id")
      .single();

    if (subError || !newSub) {
      log.error({ error: subError?.message }, "Subscription creation failed");
      await moveToDeadLetterQueue({
        paymentRef,
        reason: "subscription_creation_failed",
        lastError: subError?.message,
        context: { traceId },
      });
      return { success: false, error: "Failed to create subscription" };
    }
    subId = newSub.id;
  }

  // Assign account
  const accountResult = await assignAccount(subId, variant.product_id);
  if (!accountResult.success) {
    log.error({ error: accountResult.message, subId }, "Account assignment failed");
    await moveToDeadLetterQueue({
      paymentRef,
      reason: "account_assignment_failed",
      lastError: accountResult.message,
      context: { subscription_id: subId, traceId },
    });
    return { success: false, error: accountResult.message };
  }

  // Mark delivered
  await transitionPayment(supabase, paymentRef, "delivered", {
    trace_id: traceId,
    fulfilled_by: "system",
  }, undefined);

  // Enqueue async events via outbox pattern for reliability
  const { data: profile } = await supabase
    .from("users")
    .select("email, name")
    .eq("id", userId)
    .single();

  if (profile) {
    await enqueueOutboxEvent("SEND_CONFIRMATION_EMAIL", paymentRef, {
      email: profile.email,
      productName: "your subscription",
      dashboardUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/accounts`,
      traceId,
    });

    // Also send inline for immediate delivery (outbox is fallback)
    await sendAccountReadyEmail(
      profile.email,
      "your subscription",
      `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/accounts`
    ).catch((err) => {
      log.warn({ error: err.message }, "Inline email failed, outbox will retry");
    });
  }

  // Enqueue analytics event
  await enqueueOutboxEvent("TRACK_ANALYTICS", paymentRef, {
    event: "subscription_created",
    userId,
    variantId,
    amount: 0,
    traceId,
  }).catch(() => {});

  log.info({ bakongTransId }, "Order fulfilled successfully");

  return { success: true };
}
