export interface BakongConfig {
  account: string;
  merchantName: string;
  merchantCity: string;
  token: string;
  apiBaseUrl: string;
  webhookSecret: string;
  allowedIpRanges: string[];
}

export interface KHQRResult {
  qrDataUrl: string;
  khqrString: string;
  md5Hash: string;
}

export interface PaymentTransaction {
  id: string;
  order_id: string;
  user_id: string;
  payment_ref: string;
  amount: number;
  currency: "KHR" | "USD";
  bakong_transaction_id: string | null;
  khqr_data: string;
  md5_hash: string;
  status: PaymentStatus;
  version: number;
  expires_at: string;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

export type PaymentStatus =
  | "pending"
  | "paid"
  | "processing"
  | "delivered"
  | "failed"
  | "expired"
  | "cancelled"
  | "refunding"
  | "refunded"
  | "manual_review";

export type PaymentEvent =
  | "created"
  | "paid"
  | "processing"
  | "delivered"
  | "failed"
  | "expired"
  | "cancelled"
  | "refunded"
  | "manual_review"
  | "webhook_received"
  | "poll_verified"
  | "cron_reconciled";

export interface PaymentLogEntry {
  id: string;
  payment_ref: string;
  event: PaymentEvent;
  from_status: PaymentStatus | null;
  to_status: PaymentStatus;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface BakongCheckByMd5Response {
  responseTime: number;
  message: string;
  data: Array<{
    transactionId: string;
    transId: string;
    transType: string;
    transAmount: number;
    transCurrency: string;
    transStatus: string;
    transTime: string;
    payerName: string;
    payerAccount: string;
    payerBakongAccount: string;
    receiverName: string;
    receiverAccount: string;
    receiverBakongAccount: string;
    memo: string;
    paymentMethod: string;
    khqrDeepLink: string;
    acknowledgedDateMs: number | null;
  }>;
}

export interface BakongWebhookPayload {
  transactionId: string;
  bakongTransId: string;
  amount: number;
  currency: string;
  status: "SUCCESS" | "FAILED";
  merchantId: string;
  timestamp: string;
  signature: string;
}

export interface PaymentVerificationResult {
  success: boolean;
  status: "PAID" | "UNPAID" | "FAILED" | "EXPIRED";
  transactionId?: string;
  bakongTransId?: string;
  amount?: number;
  currency?: string;
  message?: string;
}

export interface StateTransition {
  from: PaymentStatus[];
  to: PaymentStatus;
  event: PaymentEvent;
}
