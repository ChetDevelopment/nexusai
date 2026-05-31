export const APP_NAME = "NexusAI";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
export const APP_EMAIL = "hello@nexusai.app";
export const SUPPORT_EMAIL = "support@nexusai.app";
export const SECURITY_EMAIL = "security@nexusai.app";

export const SUBSCRIPTION_STATUS = {
  ACTIVE: "active",
  PAUSED: "paused",
  CANCELLED: "cancelled",
  EXPIRED: "expired",
  PENDING: "pending",
  PAST_DUE: "past_due",
} as const;

export const ORDER_STATUS = {
  PENDING: "pending",
  PAID: "paid",
  FAILED: "failed",
  REFUNDED: "refunded",
  PARTIALLY_REFUNDED: "partially_refunded",
} as const;

export const USER_ROLES = {
  CUSTOMER: "customer",
  ADMIN: "admin",
  RESELLER: "reseller",
  SUPPORT: "support",
} as const;

export const PRODUCT_CATEGORIES = {
  ALL: "all",
  PRODUCTIVITY: "productivity",
  CREATIVE: "creative",
  RESEARCH: "research",
  CODE: "code",
  VIDEO: "video",
  AUDIO: "audio",
} as const;

export const PRODUCT_CATEGORY_LABELS: Record<string, string> = {
  all: "All",
  productivity: "Productivity",
  creative: "Creative",
  research: "Research",
  code: "Code",
  video: "Video",
  audio: "Audio",
};

export const SUPPORT_CATEGORIES = {
  BILLING: "billing",
  TECHNICAL: "technical",
  ACCOUNT: "account",
  GENERAL: "general",
  OTHER: "other",
} as const;

export const SUPPORT_PRIORITIES = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  URGENT: "urgent",
} as const;

export const TICKET_STATUS = {
  OPEN: "open",
  IN_PROGRESS: "in_progress",
  WAITING_CUSTOMER: "waiting_customer",
  RESOLVED: "resolved",
  CLOSED: "closed",
} as const;

export const REFERRAL_COMMISSION_RATE = 0.15;
export const REFERRAL_COMMISSION_DURATION_MONTHS = 12;
export const REFERRAL_LINK_EXPIRY_DAYS = 365;

export const AUTH_TOKEN_EXPIRY = 15 * 60 * 1000;
export const REFRESH_TOKEN_EXPIRY = 7 * 24 * 60 * 60 * 1000;
export const PASSWORD_RESET_EXPIRY = 60 * 60 * 1000;
export const EMAIL_VERIFICATION_EXPIRY = 24 * 60 * 60 * 1000;

export const RATE_LIMITS = {
  AUTH: { window: 60, max: 10 },
  API: { window: 60, max: 100 },
  WEBHOOK: { window: 60, max: 30 },
  ADMIN: { window: 60, max: 200 },
} as const;
