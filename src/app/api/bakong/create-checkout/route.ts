import { NextResponse } from "next/server";
import { getCurrentUser, createServiceRoleClient } from "@/lib/supabase/server";
import { generateKHQR, generatePaymentRef, md5Hex } from "@/lib/bakong/khqr";
import { createPaymentExpiry, getConfig, checkBakongApiHealth } from "@/lib/bakong/client";
import { logAuditEvent } from "@/lib/security/audit";
import { apiRateLimit, checkRateLimit } from "@/lib/security/rateLimit";
import { logger } from "@/lib/utils/logger";
import { generateTraceId, getTraceId } from "@/lib/utils/trace";
import { validateEnv } from "@/lib/utils/env-validate";

export async function POST(request: Request) {
  const traceId = getTraceId(request);
  const ip = request.headers.get("x-forwarded-for") || "unknown";
  const log = logger.child({ traceId, event: "checkout_create" });

  const { valid, missing } = validateEnv();
  if (!valid) {
    log.error({ missing }, "Missing required env vars at runtime");
    return NextResponse.json({ error: "Service misconfigured" }, { status: 500 });
  }

  const rateCheck = await checkRateLimit(`checkout:${ip}`, apiRateLimit);
  if (!rateCheck.success) {
    log.warn({ ip }, "Rate limit hit on checkout");
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const user = await getCurrentUser();
  if (!user) {
    log.warn("Unauthorized checkout attempt");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Per-customer rate limit: max 5 orders per minute
  const customerLimit = await checkRateLimit(`order:${user.id}`, apiRateLimit);
  if (!customerLimit.success) {
    log.warn({ userId: user.id }, "Customer rate limit hit");
    return NextResponse.json({
      error: "Too many orders. Please wait before creating another.",
    }, { status: 429 });
  }

  try {
    const { variantId } = await request.json();
    if (!variantId) {
      return NextResponse.json({ error: "Variant ID is required" }, { status: 400 });
    }

    // Check Bakong availability
    const bakongAvailable = await checkBakongApiHealth().catch(() => false);
    if (!bakongAvailable) {
      log.error("Bakong API is unavailable — circuit breaker open");
      return NextResponse.json({
        error: "Payment service is temporarily unavailable. Please try again in a few minutes.",
        retryAfter: 30,
      }, { status: 503 });
    }

    const supabase = createServiceRoleClient();

    const { data: variant, error: variantError } = await supabase
      .from("product_variants")
      .select("*, product:products(name)")
      .eq("id", variantId)
      .eq("status", "active")
      .single();

    if (variantError || !variant) {
      log.error({ variantId }, "Variant not found");
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const amount = variant.price_monthly || variant.price_annual || variant.price_one_time;
    if (!amount) {
      return NextResponse.json({ error: "Pricing not available" }, { status: 400 });
    }

    const config = getConfig();
    const paymentRef = generatePaymentRef();
    const expiresAt = createPaymentExpiry();

    const { qrDataUrl, md5Hash } = await generateKHQR({
      amount,
      currency: "USD",
      merchantAccount: config.account,
      merchantName: config.merchantName,
      merchantCity: config.merchantCity,
      paymentRef,
      storeLabel: "NexusAI",
    });

    // Atomically create transaction + session
    const { error: dbError } = await supabase.from("payment_transactions").insert({
      order_id: paymentRef,
      payment_ref: paymentRef,
      user_id: user.id,
      amount,
      currency: "USD",
      khqr_data: qrDataUrl,
      md5_hash: md5Hash,
      status: "pending",
      version: 1,
      expires_at: expiresAt,
      trace_id: traceId,
      metadata: { variant_id: variantId, ip },
    });

    if (dbError) {
      log.error({ error: dbError.message }, "Failed to create transaction");
      return NextResponse.json({ error: "Checkout failed" }, { status: 500 });
    }

    // Create payment session
    await supabase.from("payment_sessions").insert({
      payment_ref: paymentRef,
      user_id: user.id,
      ip_address: ip,
      user_agent: request.headers.get("user-agent") || null,
      trace_id: traceId,
      expires_at: expiresAt,
    });

    // Create order
    await supabase.from("orders").insert({
      user_id: user.id,
      status: "pending",
      subtotal: amount,
      total: amount,
      currency: "USD",
      trace_id: traceId,
      metadata: {
        transaction_id: paymentRef,
        variant_id: variantId,
        product_name: variant.product?.name,
        variant_name: variant.name,
        md5_hash: md5Hash,
      },
    });

    // Log
    await supabase.from("payment_logs").insert({
      payment_ref: paymentRef,
      event: "created",
      from_status: null,
      to_status: "pending",
      metadata: { trace_id: traceId, variant_id: variantId, amount },
    });

    log.info(
      { paymentRef, amount, variantId, productName: variant.product?.name },
      "Checkout created"
    );

    return NextResponse.json({
      success: true,
      paymentRef,
      qrDataUrl,
      md5Hash,
      amount,
      currency: "USD",
      expiresAt,
      traceId,
      variant: { name: variant.name, productName: variant.product?.name },
    });
  } catch (error) {
    log.error({ error: (error as Error).message }, "Checkout error");
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
