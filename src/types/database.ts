export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          name: string;
          role: "customer" | "admin" | "reseller" | "support";
          avatar_url: string | null;
          timezone: string | null;
          email_verified: boolean;
          referral_code: string | null;
          referred_by: string | null;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          name: string;
          role?: "customer" | "admin" | "reseller" | "support";
          avatar_url?: string | null;
          timezone?: string | null;
          email_verified?: boolean;
          referral_code?: string | null;
          referred_by?: string | null;
          metadata?: Json;
        };
        Update: {
          email?: string;
          name?: string;
          role?: "customer" | "admin" | "reseller" | "support";
          avatar_url?: string | null;
          timezone?: string | null;
          email_verified?: boolean;
          referral_code?: string | null;
          referred_by?: string | null;
          metadata?: Json;
        };
      };
      products: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string;
          category: "productivity" | "creative" | "research" | "code" | "video" | "audio";
          logo_url: string | null;
          image_url: string | null;
          features: string[];
          meta_title: string | null;
          meta_description: string | null;
          status: "draft" | "active" | "archived";
          subscriber_count: number;
          average_rating: number;
          retail_price: number | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          name: string;
          slug: string;
          description: string;
          category: "productivity" | "creative" | "research" | "code" | "video" | "audio";
          logo_url?: string | null;
          image_url?: string | null;
          features?: string[];
          meta_title?: string | null;
          meta_description?: string | null;
          status?: "draft" | "active" | "archived";
          subscriber_count?: number;
          average_rating?: number;
          retail_price?: number | null;
          sort_order?: number;
        };
        Update: {
          name?: string;
          slug?: string;
          description?: string;
          category?: "productivity" | "creative" | "research" | "code" | "video" | "audio";
          logo_url?: string | null;
          image_url?: string | null;
          features?: string[];
          meta_title?: string | null;
          meta_description?: string | null;
          status?: "draft" | "active" | "archived";
          subscriber_count?: number;
          average_rating?: number;
          retail_price?: number | null;
          sort_order?: number;
        };
      };
      product_variants: {
        Row: {
          id: string;
          product_id: string;
          name: string;
          slug: string;
          description: string | null;
          price_monthly: number | null;
          price_annual: number | null;
          price_one_time: number | null;
          lemonsqueezy_variant_id: string | null;
          features: string[];
          is_most_popular: boolean;
          sort_order: number;
          status: "active" | "inactive";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          product_id: string;
          name: string;
          slug: string;
          description?: string | null;
          price_monthly?: number | null;
          price_annual?: number | null;
          price_one_time?: number | null;
          lemonsqueezy_variant_id?: string | null;
          features?: string[];
          is_most_popular?: boolean;
          sort_order?: number;
          status?: "active" | "inactive";
        };
        Update: {
          name?: string;
          slug?: string;
          description?: string | null;
          price_monthly?: number | null;
          price_annual?: number | null;
          price_one_time?: number | null;
          lemonsqueezy_variant_id?: string | null;
          features?: string[];
          is_most_popular?: boolean;
          sort_order?: number;
          status?: "active" | "inactive";
        };
      };
      bundles: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string;
          discount_percentage: number;
          price_monthly: number;
          price_annual: number | null;
          image_url: string | null;
          status: "active" | "inactive";
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          name: string;
          slug: string;
          description: string;
          discount_percentage: number;
          price_monthly: number;
          price_annual?: number | null;
          image_url?: string | null;
          status?: "active" | "inactive";
          sort_order?: number;
        };
        Update: {
          name?: string;
          slug?: string;
          description?: string;
          discount_percentage?: number;
          price_monthly?: number;
          price_annual?: number | null;
          image_url?: string | null;
          status?: "active" | "inactive";
          sort_order?: number;
        };
      };
      bundle_items: {
        Row: {
          id: string;
          bundle_id: string;
          product_id: string;
          created_at: string;
        };
        Insert: {
          bundle_id: string;
          product_id: string;
        };
        Update: never;
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          variant_id: string;
          bundle_id: string | null;
          status: "active" | "paused" | "cancelled" | "expired" | "pending" | "past_due";
          billing_interval: "monthly" | "annual";
          lemonsqueezy_subscription_id: string | null;
          lemonsqueezy_order_id: string | null;
          current_period_start: string;
          current_period_end: string;
          cancelled_at: string | null;
          trial_ends_at: string | null;
          seats: number;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          product_id: string;
          variant_id: string;
          bundle_id?: string | null;
          status?: "active" | "paused" | "cancelled" | "expired" | "pending" | "past_due";
          billing_interval: "monthly" | "annual";
          lemonsqueezy_subscription_id?: string | null;
          lemonsqueezy_order_id?: string | null;
          current_period_start: string;
          current_period_end: string;
          cancelled_at?: string | null;
          trial_ends_at?: string | null;
          seats?: number;
          metadata?: Json;
        };
        Update: {
          status?: "active" | "paused" | "cancelled" | "expired" | "pending" | "past_due";
          billing_interval?: "monthly" | "annual";
          lemonsqueezy_subscription_id?: string | null;
          lemonsqueezy_order_id?: string | null;
          current_period_start?: string;
          current_period_end?: string;
          cancelled_at?: string | null;
          trial_ends_at?: string | null;
          seats?: number;
          metadata?: Json;
        };
      };
      subscription_seats: {
        Row: {
          id: string;
          subscription_id: string;
          user_id: string;
          email: string;
          status: "invited" | "active" | "removed";
          invited_at: string;
          accepted_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          subscription_id: string;
          user_id: string;
          email: string;
          status?: "invited" | "active" | "removed";
          invited_at?: string;
          accepted_at?: string | null;
        };
        Update: {
          status?: "invited" | "active" | "removed";
          accepted_at?: string | null;
        };
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          lemonsqueezy_order_id: string | null;
          lemonsqueezy_invoice_url: string | null;
          status: "pending" | "paid" | "failed" | "refunded" | "partially_refunded";
          subtotal: number;
          tax: number;
          total: number;
          currency: string;
          coupon_code: string | null;
          discount_amount: number;
          billing_address: Json | null;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          lemonsqueezy_order_id?: string | null;
          lemonsqueezy_invoice_url?: string | null;
          status?: "pending" | "paid" | "failed" | "refunded" | "partially_refunded";
          subtotal: number;
          tax?: number;
          total: number;
          currency?: string;
          coupon_code?: string | null;
          discount_amount?: number;
          billing_address?: Json | null;
          metadata?: Json;
        };
        Update: {
          status?: "pending" | "paid" | "failed" | "refunded" | "partially_refunded";
          lemonsqueezy_order_id?: string | null;
          lemonsqueezy_invoice_url?: string | null;
          subtotal?: number;
          tax?: number;
          total?: number;
          currency?: string;
          coupon_code?: string | null;
          discount_amount?: number;
          billing_address?: Json | null;
          metadata?: Json;
        };
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string;
          variant_id: string | null;
          bundle_id: string | null;
          quantity: number;
          unit_price: number;
          total_price: number;
          created_at: string;
        };
        Insert: {
          order_id: string;
          product_id: string;
          variant_id?: string | null;
          bundle_id?: string | null;
          quantity?: number;
          unit_price: number;
          total_price: number;
        };
        Update: never;
      };
      accounts: {
        Row: {
          id: string;
          product_id: string;
          credential_type: "email_password" | "api_key" | "oauth_token" | "session_cookie";
          credential_data: string;
          status: "available" | "assigned" | "flagged" | "expired";
          last_verified_at: string | null;
          notes: string | null;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          product_id: string;
          credential_type: "email_password" | "api_key" | "oauth_token" | "session_cookie";
          credential_data: string;
          status?: "available" | "assigned" | "flagged" | "expired";
          last_verified_at?: string | null;
          notes?: string | null;
          metadata?: Json;
        };
        Update: {
          credential_type?: "email_password" | "api_key" | "oauth_token" | "session_cookie";
          credential_data?: string;
          status?: "available" | "assigned" | "flagged" | "expired";
          last_verified_at?: string | null;
          notes?: string | null;
          metadata?: Json;
        };
      };
      account_assignments: {
        Row: {
          id: string;
          account_id: string;
          subscription_id: string;
          assigned_by: string;
          assigned_at: string;
          revoked_at: string | null;
        };
        Insert: {
          account_id: string;
          subscription_id: string;
          assigned_by: string;
          assigned_at?: string;
          revoked_at?: string | null;
        };
        Update: {
          revoked_at?: string | null;
        };
      };
      usage_logs: {
        Row: {
          id: string;
          user_id: string;
          action: string;
          resource_type: string;
          resource_id: string | null;
          metadata: Json;
          ip_address: string | null;
          user_agent: string | null;
          created_at: string;
        };
        Insert: {
          user_id: string;
          action: string;
          resource_type: string;
          resource_id?: string | null;
          metadata?: Json;
          ip_address?: string | null;
          user_agent?: string | null;
        };
        Update: never;
      };
      referrals: {
        Row: {
          id: string;
          referrer_id: string;
          referred_id: string | null;
          referred_email: string;
          status: "pending" | "converted" | "paid" | "expired";
          commission_rate: number;
          commission_earned: number;
          commission_paid: number;
          expires_at: string;
          converted_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          referrer_id: string;
          referred_id?: string | null;
          referred_email: string;
          status?: "pending" | "converted" | "paid" | "expired";
          commission_rate?: number;
          commission_earned?: number;
          commission_paid?: number;
          expires_at: string;
          converted_at?: string | null;
        };
        Update: {
          referred_id?: string | null;
          status?: "pending" | "converted" | "paid" | "expired";
          commission_earned?: number;
          commission_paid?: number;
          converted_at?: string | null;
        };
      };
      affiliate_clicks: {
        Row: {
          id: string;
          affiliate_id: string;
          link_id: string;
          ip_address: string | null;
          user_agent: string | null;
          referrer: string | null;
          converted: boolean;
          created_at: string;
        };
        Insert: {
          affiliate_id: string;
          link_id: string;
          ip_address?: string | null;
          user_agent?: string | null;
          referrer?: string | null;
          converted?: boolean;
        };
        Update: {
          converted?: boolean;
        };
      };
      support_tickets: {
        Row: {
          id: string;
          user_id: string;
          assigned_to: string | null;
          subject: string;
          category: "billing" | "technical" | "account" | "general" | "other";
          priority: "low" | "medium" | "high" | "urgent";
          status: "open" | "in_progress" | "waiting_customer" | "resolved" | "closed";
          description: string;
          attachments: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          assigned_to?: string | null;
          subject: string;
          category: "billing" | "technical" | "account" | "general" | "other";
          priority?: "low" | "medium" | "high" | "urgent";
          status?: "open" | "in_progress" | "waiting_customer" | "resolved" | "closed";
          description: string;
          attachments?: string[];
        };
        Update: {
          assigned_to?: string | null;
          subject?: string;
          category?: "billing" | "technical" | "account" | "general" | "other";
          priority?: "low" | "medium" | "high" | "urgent";
          status?: "open" | "in_progress" | "waiting_customer" | "resolved" | "closed";
          description?: string;
          attachments?: string[];
        };
      };
      support_ticket_messages: {
        Row: {
          id: string;
          ticket_id: string;
          sender_id: string;
          message: string;
          attachments: string[];
          is_internal: boolean;
          created_at: string;
        };
        Insert: {
          ticket_id: string;
          sender_id: string;
          message: string;
          attachments?: string[];
          is_internal?: boolean;
        };
        Update: never;
      };
      admin_activity_logs: {
        Row: {
          id: string;
          action: string;
          severity: "info" | "warning" | "critical";
          actor_id: string | null;
          target_id: string | null;
          metadata: Json;
          ip_address: string | null;
          user_agent: string | null;
          created_at: string;
        };
        Insert: {
          action: string;
          severity: "info" | "warning" | "critical";
          actor_id?: string | null;
          target_id?: string | null;
          metadata?: Json;
          ip_address?: string | null;
          user_agent?: string | null;
        };
        Update: never;
      };
      email_queue: {
        Row: {
          id: string;
          to: string;
          subject: string;
          template: string;
          data: Json;
          status: "pending" | "sent" | "failed";
          error: string | null;
          sent_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          to: string;
          subject: string;
          template: string;
          data: Json;
          status?: "pending" | "sent" | "failed";
          error?: string | null;
          sent_at?: string | null;
        };
        Update: {
          status?: "pending" | "sent" | "failed";
          error?: string | null;
          sent_at?: string | null;
        };
      };
      notification_preferences: {
        Row: {
          id: string;
          user_id: string;
          email_subscription_confirmations: boolean;
          email_renewal_reminders: boolean;
          email_payment_failures: boolean;
          email_promotions: boolean;
          email_security_alerts: boolean;
          email_support_updates: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          email_subscription_confirmations?: boolean;
          email_renewal_reminders?: boolean;
          email_payment_failures?: boolean;
          email_promotions?: boolean;
          email_security_alerts?: boolean;
          email_support_updates?: boolean;
        };
        Update: {
          email_subscription_confirmations?: boolean;
          email_renewal_reminders?: boolean;
          email_payment_failures?: boolean;
          email_promotions?: boolean;
          email_security_alerts?: boolean;
          email_support_updates?: boolean;
        };
      };
      ratings: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          rating: number;
          review: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          product_id: string;
          rating: number;
          review?: string | null;
        };
        Update: {
          rating?: number;
          review?: string | null;
        };
      };
      coupons: {
        Row: {
          id: string;
          code: string;
          discount_type: "percentage" | "fixed";
          discount_value: number;
          max_uses: number | null;
          current_uses: number;
          min_subtotal: number | null;
          product_ids: string[];
          expires_at: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          code: string;
          discount_type: "percentage" | "fixed";
          discount_value: number;
          max_uses?: number | null;
          current_uses?: number;
          min_subtotal?: number | null;
          product_ids?: string[];
          expires_at?: string | null;
          is_active?: boolean;
        };
        Update: {
          code?: string;
          discount_type?: "percentage" | "fixed";
          discount_value?: number;
          max_uses?: number | null;
          current_uses?: number;
          min_subtotal?: number | null;
          product_ids?: string[];
          expires_at?: string | null;
          is_active?: boolean;
        };
      };
    };
      payment_transactions: {
        Row: {
          id: string;
          order_id: string;
          user_id: string;
          amount: number;
          currency: "USD" | "KHR";
          bakong_transaction_id: string | null;
          khqr_data: string;
          status: "pending" | "paid" | "failed" | "expired" | "refunded";
          expires_at: string;
          paid_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          order_id: string;
          user_id: string;
          amount: number;
          currency?: "USD" | "KHR";
          bakong_transaction_id?: string | null;
          khqr_data: string;
          status?: "pending" | "paid" | "failed" | "expired" | "refunded";
          expires_at: string;
          paid_at?: string | null;
        };
        Update: {
          order_id?: string;
          status?: "pending" | "paid" | "failed" | "expired" | "refunded";
          bakong_transaction_id?: string | null;
          paid_at?: string | null;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
