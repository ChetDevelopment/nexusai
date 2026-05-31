export interface SubscriptionWithProduct {
  id: string;
  user_id: string;
  product_id: string;
  variant_id: string;
  bundle_id: string | null;
  status: SubscriptionStatus;
  billing_interval: "monthly" | "annual";
  current_period_start: string;
  current_period_end: string;
  cancelled_at: string | null;
  seats: number;
  product: {
    name: string;
    slug: string;
    logo_url: string | null;
    category: string;
  };
  variant: {
    name: string;
    price_monthly: number | null;
    price_annual: number | null;
  };
}

export type SubscriptionStatus =
  | "active"
  | "paused"
  | "cancelled"
  | "expired"
  | "pending"
  | "past_due";

export interface OrderWithItems {
  id: string;
  user_id: string;
  status: OrderStatus;
  subtotal: number;
  tax: number;
  total: number;
  currency: string;
  lemonsqueezy_invoice_url: string | null;
  created_at: string;
  items: OrderItemDisplay[];
}

export type OrderStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded"
  | "partially_refunded";

export interface OrderItemDisplay {
  id: string;
  product_name: string;
  variant_name: string | null;
  bundle_name: string | null;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface DashboardStats {
  active_subscriptions: number;
  total_spent: number;
  referral_earnings: number;
  pending_earnings: number;
}

export interface AdminDashboardMetrics {
  mrr: number;
  arr: number;
  mom_growth: number;
  churn_rate: number;
  total_customers: number;
  active_subscriptions: number;
  pending_orders: number;
  open_tickets: number;
}

export interface RevenueChartData {
  date: string;
  revenue: number;
  subscriptions: number;
}

export interface ReferralStats {
  total_referred: number;
  pending_commission: number;
  approved_commission: number;
  paid_out: number;
  referral_link: string;
}

export interface SupportTicketWithMessages {
  id: string;
  subject: string;
  category: string;
  priority: string;
  status: string;
  created_at: string;
  updated_at: string;
  messages: TicketMessage[];
}

export interface TicketMessage {
  id: string;
  sender_id: string;
  message: string;
  attachments: string[];
  is_internal: boolean;
  created_at: string;
}

export interface ProductWithVariants {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  logo_url: string | null;
  image_url: string | null;
  features: string[];
  status: string;
  subscriber_count: number;
  average_rating: number;
  retail_price: number | null;
  variants: ProductVariantDisplay[];
}

export interface ProductVariantDisplay {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price_monthly: number | null;
  price_annual: number | null;
  price_one_time: number | null;
  features: string[];
  is_most_popular: boolean;
}

export interface BundleWithProducts {
  id: string;
  name: string;
  slug: string;
  description: string;
  discount_percentage: number;
  price_monthly: number;
  price_annual: number | null;
  products: {
    id: string;
    name: string;
    slug: string;
    logo_url: string | null;
  }[];
}
