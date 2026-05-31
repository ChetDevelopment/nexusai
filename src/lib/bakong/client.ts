import crypto from "node:crypto";
import { CircuitBreaker } from "@/lib/utils/circuit-breaker";
import { logger } from "@/lib/utils/logger";
import type { BakongConfig, BakongCheckByMd5Response, PaymentVerificationResult } from "./types";

const DEFAULT_API_BASE = "https://api-bakong.nbc.gov.kh";

const circuitBreaker = new CircuitBreaker({
  name: "bakong-api",
  failureThreshold: 5,
  resetTimeoutMs: 30_000,
});

export function getConfig(): BakongConfig {
  const token = process.env.BAKONG_TOKEN;
  if (!token) throw new Error("BAKONG_TOKEN is not set");

  return {
    account: process.env.BAKONG_ACCOUNT || "",
    merchantName: process.env.BAKONG_MERCHANT_NAME || "NexusAI Marketplace",
    merchantCity: process.env.BAKONG_MERCHANT_CITY || "Phnom Penh",
    token,
    apiBaseUrl: (process.env.BAKONG_API_BASE || DEFAULT_API_BASE).replace(/\/+$/, ""),
    webhookSecret: process.env.BAKONG_WEBHOOK_SECRET || "",
    allowedIpRanges: (process.env.BAKONG_IP_RANGES || "103.253.232.0/24,103.253.233.0/24").split(","),
  };
}

// ============================================================================
// Bakong API request helper with retry + exponential backoff + jitter
// ============================================================================
async function bakongApiRequestRaw<T>(
  endpoint: string,
  body: Record<string, unknown>,
  retries = 3,
  traceId?: string
): Promise<T> {
  const config = getConfig();
  const url = `${config.apiBaseUrl}${endpoint}`;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.token}`,
          ...(traceId ? { "X-Trace-Id": traceId } : {}),
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Bakong API ${response.status}: ${text}`);
      }

      return response.json();
    } catch (err) {
      logger.error(
        { endpoint, attempt, retries, error: (err as Error).message, traceId },
        "Bakong API request failed"
      );

      if (attempt === retries) throw err;
      const baseDelay = 1000 * Math.pow(2, attempt - 1);
      const jitter = Math.random() * 500;
      await new Promise((r) => setTimeout(r, baseDelay + jitter));
    }
  }

  throw new Error("Bakong API request failed after all retries");
}

async function bakongApiRequest<T>(
  endpoint: string,
  body: Record<string, unknown>,
  retries = 3,
  traceId?: string
): Promise<T> {
  return circuitBreaker.call(
    () => bakongApiRequestRaw<T>(endpoint, body, retries, traceId),
    { endpoint, traceId }
  );
}

export async function checkBakongApiHealth(): Promise<boolean> {
  try {
    const status = circuitBreaker.getStatus();
    if (status.state === "OPEN") return false;

    // Quick connectivity check using a lightweight endpoint
    await bakongApiRequestRaw("/v1/check_transaction_by_md5", { md5: "00000000000000000000000000000000" }, 1);
    return true;
  } catch {
    return false;
  }
}

export { circuitBreaker };

// ============================================================================
// Check transaction by MD5 (primary verification method)
// ============================================================================
export async function checkTransactionByMd5(
  md5Hash: string,
  traceId?: string
): Promise<BakongCheckByMd5Response> {
  return bakongApiRequest<BakongCheckByMd5Response>(
    "/v1/check_transaction_by_md5",
    { md5: md5Hash.toLowerCase() },
    3,
    traceId
  );
}

// ============================================================================
// Amount tolerance per currency
// ============================================================================
function getAmountTolerance(currency: string): number {
  switch (currency) {
    case "KHR": return 1;
    case "USD": return 0.01;
    default: return 0.01;
  }
}

// ============================================================================
// Verify a payment using MD5 hash
// ============================================================================
export async function verifyPaymentByMd5(
  md5Hash: string,
  expectedAmount: number,
  expectedCurrency = "USD",
  traceId?: string
): Promise<PaymentVerificationResult> {
  const log = logger.child({ md5Hash: md5Hash.slice(0, 8) + "...", traceId });

  try {
    const result = await checkTransactionByMd5(md5Hash, traceId);

    if (!result.data || result.data.length === 0) {
      log.info("No transaction found for MD5 hash");
      return { success: false, status: "UNPAID", message: "No transaction found" };
    }

    const txn = result.data[0];

    const isPaid =
      txn.transStatus === "PAID" ||
      txn.transStatus === "SUCCESS" ||
      txn.transStatus === "COMPLETED" ||
      (txn.acknowledgedDateMs !== null && txn.acknowledgedDateMs > 0);

    if (isPaid) {
      const tolerance = getAmountTolerance(expectedCurrency);
      const amountDiff = Math.abs(txn.transAmount - expectedAmount);

      if (amountDiff > tolerance) {
        log.error(
          { expected: expectedAmount, received: txn.transAmount, tolerance },
          "Amount mismatch on payment verification"
        );
        return {
          success: false,
          status: "FAILED",
          message: `Amount mismatch: expected ${expectedAmount}±${tolerance}, received ${txn.transAmount}`,
        };
      }

      log.info({ bakongTransId: txn.transId, amount: txn.transAmount }, "Payment verified");
      return {
        success: true,
        status: "PAID",
        transactionId: txn.transactionId,
        bakongTransId: txn.transId,
        amount: txn.transAmount,
        currency: txn.transCurrency,
        message: "Payment confirmed",
      };
    }

    if (txn.transStatus === "FAILED") {
      log.warn("Transaction failed");
      return { success: false, status: "FAILED", message: "Transaction failed" };
    }

    log.debug("Transaction still pending");
    return { success: false, status: "UNPAID", message: "Transaction pending" };
  } catch (error) {
    log.error({ error: (error as Error).message }, "Payment verification error");
    return {
      success: false,
      status: "UNPAID",
      message: error instanceof Error ? error.message : "Verification error",
    };
  }
}

// ============================================================================
// Webhook security
// ============================================================================
export function verifyHmacSignature(
  payload: string,
  signature: string,
  secret?: string
): boolean {
  const config = getConfig();
  const key = secret || config.webhookSecret;
  if (!key) return true;

  const expected = crypto
    .createHmac("sha256", key)
    .update(payload)
    .digest("hex");

  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch {
    return false;
  }
}

export function isIpAllowed(ip: string): boolean {
  const config = getConfig();

  function ipToLong(ipStr: string): number {
    return ipStr.split(".").reduce((acc, octet) => (acc << 8) + parseInt(octet, 10), 0) >>> 0;
  }

  return config.allowedIpRanges.some((range) => {
    const [base, bits] = range.split("/");
    if (!bits) return ip === base;
    const mask = ~(2 ** (32 - parseInt(bits)) - 1) >>> 0;
    return (ipToLong(ip) & mask) === (ipToLong(base) & mask);
  });
}

// ============================================================================
// Utility
// ============================================================================
export function createPaymentExpiry(): string {
  return new Date(Date.now() + 30 * 60 * 1000).toISOString();
}

export function isPaymentExpired(expiresAt: string): boolean {
  return new Date(expiresAt).getTime() < Date.now();
}
