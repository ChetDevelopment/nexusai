export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string[]>;
}

export interface WebhookPayload {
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

export interface LemonSqueezyOrderAttributes {
  order_id: number;
  store_id: number;
  customer_id: number;
  identifier: string;
  order_number: number;
  user_name: string;
  user_email: string;
  currency: string;
  currency_rate: string;
  subtotal: number;
  discount_total: number;
  tax: number;
  total: number;
  subtotal_usd: number;
  discount_total_usd: number;
  tax_usd: number;
  total_usd: number;
  tax_name: string;
  tax_rate: string;
  status: string;
  status_formatted: string;
  first_subscription_item: Record<string, unknown>;
  invoice_url: string;
  created_at: string;
  updated_at: string;
}

export interface LemonSqueezySubscriptionAttributes {
  subscription_id: number;
  store_id: number;
  customer_id: number;
  order_id: number;
  product_id: number;
  variant_id: number;
  product_name: string;
  variant_name: string;
  user_name: string;
  user_email: string;
  status: string;
  status_formatted: string;
  card_brand: string;
  card_last_four: string;
  trial_ends_at: string | null;
  renews_at: string;
  ends_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CheckoutSession {
  url: string;
  order_id: string;
  variant_id: string;
}

export interface AccountCredentials {
  email?: string;
  password?: string;
  api_key?: string;
  token?: string;
  session?: string;
  login_url?: string;
  notes?: string;
}
