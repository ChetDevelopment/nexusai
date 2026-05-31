import type { PaymentVerificationResult } from "@/lib/bakong/types";

export interface PaymentProvider {
  readonly name: string;

  initiatePayment(params: {
    amount: number;
    currency: "KHR" | "USD";
    paymentRef: string;
    metadata?: Record<string, unknown>;
  }): Promise<{
    success: boolean;
    qrDataUrl?: string;
    paymentRef: string;
    error?: string;
  }>;

  verifyPayment(
    paymentRef: string,
    expectedAmount: number,
    expectedCurrency: string,
    traceId?: string
  ): Promise<PaymentVerificationResult>;

  processWebhook(request: Request): Promise<{ received: boolean; paymentRef?: string }>;

  isAvailable(): Promise<boolean>;

  getConfig(): Record<string, unknown>;
}

export async function getAvailableProviders(): Promise<string[]> {
  try {
    const { createServiceRoleClient } = await import("@/lib/supabase/server");
    const supabase = createServiceRoleClient();

    const { data: providers } = await supabase
      .from("payment_provider_config")
      .select("provider")
      .eq("is_active", true)
      .eq("is_available", true)
      .order("priority", { ascending: true });

    return (providers || []).map((p) => p.provider);
  } catch {
    return ["BAKONG"];
  }
}
