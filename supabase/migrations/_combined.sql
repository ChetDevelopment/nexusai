-- NexusAI Marketplace - Initial Schema
-- All tables include id, created_at, updated_at, appropriate FKs, and indexes

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 00. Helper: updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- USERS (extends Supabase auth.users)
-- ============================================================================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin', 'reseller', 'support')),
  avatar_url TEXT,
  timezone TEXT,
  email_verified BOOLEAN DEFAULT FALSE,
  referral_code TEXT UNIQUE,
  referred_by UUID REFERENCES users(id) ON DELETE SET NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_referral_code ON users(referral_code);

CREATE TRIGGER set_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- PRODUCTS
-- ============================================================================
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('productivity', 'creative', 'research', 'code', 'video', 'audio')),
  logo_url TEXT,
  image_url TEXT,
  features TEXT[] DEFAULT '{}',
  meta_title TEXT,
  meta_description TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'archived')),
  subscriber_count INTEGER DEFAULT 0,
  average_rating NUMERIC(3,2) DEFAULT 0,
  retail_price NUMERIC(10,2),
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_slug ON products(slug);

CREATE TRIGGER set_products_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- PRODUCT VARIANTS
-- ============================================================================
CREATE TABLE product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT,
  price_monthly NUMERIC(10,2),
  price_annual NUMERIC(10,2),
  price_one_time NUMERIC(10,2),
  lemonsqueezy_variant_id TEXT,
  features TEXT[] DEFAULT '{}',
  is_most_popular BOOLEAN DEFAULT FALSE,
  sort_order INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(product_id, slug)
);

CREATE INDEX idx_variants_product ON product_variants(product_id);
CREATE INDEX idx_variants_status ON product_variants(status);

CREATE TRIGGER set_variants_updated_at BEFORE UPDATE ON product_variants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- BUNDLES
-- ============================================================================
CREATE TABLE bundles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  discount_percentage NUMERIC(5,2) NOT NULL CHECK (discount_percentage >= 0 AND discount_percentage <= 100),
  price_monthly NUMERIC(10,2) NOT NULL,
  price_annual NUMERIC(10,2),
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_bundles_status ON bundles(status);

CREATE TRIGGER set_bundles_updated_at BEFORE UPDATE ON bundles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- BUNDLE ITEMS
-- ============================================================================
CREATE TABLE bundle_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bundle_id UUID NOT NULL REFERENCES bundles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(bundle_id, product_id)
);

CREATE INDEX idx_bundle_items_bundle ON bundle_items(bundle_id);
CREATE INDEX idx_bundle_items_product ON bundle_items(product_id);

-- ============================================================================
-- SUBSCRIPTIONS
-- ============================================================================
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id UUID NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  bundle_id UUID REFERENCES bundles(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('active', 'paused', 'cancelled', 'expired', 'pending', 'past_due')),
  billing_interval TEXT NOT NULL CHECK (billing_interval IN ('monthly', 'annual')),
  lemonsqueezy_subscription_id TEXT,
  lemonsqueezy_order_id TEXT,
  current_period_start TIMESTAMPTZ NOT NULL,
  current_period_end TIMESTAMPTZ NOT NULL,
  cancelled_at TIMESTAMPTZ,
  trial_ends_at TIMESTAMPTZ,
  seats INTEGER DEFAULT 1,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_user ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_product ON subscriptions(product_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_subscriptions_ls_id ON subscriptions(lemonsqueezy_subscription_id);
CREATE INDEX idx_subscriptions_period_end ON subscriptions(current_period_end);

CREATE TRIGGER set_subscriptions_updated_at BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- SUBSCRIPTION SEATS (enterprise/team)
-- ============================================================================
CREATE TABLE subscription_seats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  email TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'invited' CHECK (status IN ('invited', 'active', 'removed')),
  invited_at TIMESTAMPTZ DEFAULT NOW(),
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_seats_subscription ON subscription_seats(subscription_id);
CREATE INDEX idx_seats_email ON subscription_seats(email);

CREATE TRIGGER set_seats_updated_at BEFORE UPDATE ON subscription_seats
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- ORDERS
-- ============================================================================
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lemonsqueezy_order_id TEXT,
  lemonsqueezy_invoice_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'refunded', 'partially_refunded')),
  subtotal NUMERIC(10,2) NOT NULL,
  tax NUMERIC(10,2) DEFAULT 0,
  total NUMERIC(10,2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  coupon_code TEXT,
  discount_amount NUMERIC(10,2) DEFAULT 0,
  billing_address JSONB,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_ls_id ON orders(lemonsqueezy_order_id);
CREATE INDEX idx_orders_created ON orders(created_at DESC);

CREATE TRIGGER set_orders_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- ORDER ITEMS
-- ============================================================================
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES product_variants(id) ON DELETE SET NULL,
  bundle_id UUID REFERENCES bundles(id) ON DELETE SET NULL,
  quantity INTEGER DEFAULT 1,
  unit_price NUMERIC(10,2) NOT NULL,
  total_price NUMERIC(10,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_product ON order_items(product_id);

-- ============================================================================
-- ACCOUNTS (encrypted AI credentials pool)
-- ============================================================================
CREATE TABLE accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  credential_type TEXT NOT NULL CHECK (credential_type IN ('email_password', 'api_key', 'oauth_token', 'session_cookie')),
  credential_data TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'assigned', 'flagged', 'expired')),
  last_verified_at TIMESTAMPTZ,
  notes TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_accounts_product ON accounts(product_id);
CREATE INDEX idx_accounts_status ON accounts(status);

CREATE TRIGGER set_accounts_updated_at BEFORE UPDATE ON accounts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- ACCOUNT ASSIGNMENTS
-- ============================================================================
CREATE TABLE account_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
  assigned_by TEXT NOT NULL,
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  revoked_at TIMESTAMPTZ,
  UNIQUE(account_id, subscription_id)
);

CREATE INDEX idx_assignments_account ON account_assignments(account_id);
CREATE INDEX idx_assignments_subscription ON account_assignments(subscription_id);

-- ============================================================================
-- USAGE LOGS
-- ============================================================================
CREATE TABLE usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_usage_user ON usage_logs(user_id);
CREATE INDEX idx_usage_action ON usage_logs(action);
CREATE INDEX idx_usage_created ON usage_logs(created_at DESC);

-- ============================================================================
-- REFERRALS
-- ============================================================================
CREATE TABLE referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  referred_id UUID REFERENCES users(id) ON DELETE SET NULL,
  referred_email TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'converted', 'paid', 'expired')),
  commission_rate NUMERIC(5,4) NOT NULL DEFAULT 0.15,
  commission_earned NUMERIC(10,2) DEFAULT 0,
  commission_paid NUMERIC(10,2) DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  converted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_referrals_referrer ON referrals(referrer_id);
CREATE INDEX idx_referrals_status ON referrals(status);

CREATE TRIGGER set_referrals_updated_at BEFORE UPDATE ON referrals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- AFFILIATE CLICKS
-- ============================================================================
CREATE TABLE affiliate_clicks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  link_id TEXT NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  referrer TEXT,
  converted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_clicks_affiliate ON affiliate_clicks(affiliate_id);
CREATE INDEX idx_clicks_link ON affiliate_clicks(link_id);

-- ============================================================================
-- SUPPORT TICKETS
-- ============================================================================
CREATE TABLE support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
  subject TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('billing', 'technical', 'account', 'general', 'other')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'waiting_customer', 'resolved', 'closed')),
  description TEXT NOT NULL,
  attachments TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_tickets_user ON support_tickets(user_id);
CREATE INDEX idx_tickets_status ON support_tickets(status);
CREATE INDEX idx_tickets_priority ON support_tickets(priority);
CREATE INDEX idx_tickets_assigned ON support_tickets(assigned_to);

CREATE TRIGGER set_tickets_updated_at BEFORE UPDATE ON support_tickets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- SUPPORT TICKET MESSAGES
-- ============================================================================
CREATE TABLE support_ticket_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  attachments TEXT[] DEFAULT '{}',
  is_internal BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_messages_ticket ON support_ticket_messages(ticket_id);

-- ============================================================================
-- ADMIN ACTIVITY LOGS
-- ============================================================================
CREATE TABLE admin_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('info', 'warning', 'critical')),
  actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  target_id TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_admin_logs_action ON admin_activity_logs(action);
CREATE INDEX idx_admin_logs_severity ON admin_activity_logs(severity);
CREATE INDEX idx_admin_logs_created ON admin_activity_logs(created_at DESC);
CREATE INDEX idx_admin_logs_actor ON admin_activity_logs(actor_id);

-- ============================================================================
-- EMAIL QUEUE
-- ============================================================================
CREATE TABLE email_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  to_address TEXT NOT NULL,
  subject TEXT NOT NULL,
  template TEXT NOT NULL,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  error TEXT,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_email_queue_status ON email_queue(status);
CREATE INDEX idx_email_queue_created ON email_queue(created_at);

CREATE TRIGGER set_email_queue_updated_at BEFORE UPDATE ON email_queue
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- NOTIFICATION PREFERENCES
-- ============================================================================
CREATE TABLE notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  email_subscription_confirmations BOOLEAN DEFAULT TRUE,
  email_renewal_reminders BOOLEAN DEFAULT TRUE,
  email_payment_failures BOOLEAN DEFAULT TRUE,
  email_promotions BOOLEAN DEFAULT FALSE,
  email_security_alerts BOOLEAN DEFAULT TRUE,
  email_support_updates BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER set_notification_prefs_updated_at BEFORE UPDATE ON notification_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- RATINGS & REVIEWS
-- ============================================================================
CREATE TABLE ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

CREATE INDEX idx_ratings_product ON ratings(product_id);

CREATE TRIGGER set_ratings_updated_at BEFORE UPDATE ON ratings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- COUPONS / DISCOUNT CODES
-- ============================================================================
CREATE TABLE coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value NUMERIC(10,2) NOT NULL CHECK (discount_value > 0),
  max_uses INTEGER,
  current_uses INTEGER DEFAULT 0,
  min_subtotal NUMERIC(10,2),
  product_ids UUID[] DEFAULT '{}',
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_coupons_code ON coupons(code);
CREATE INDEX idx_coupons_active ON coupons(is_active);

CREATE TRIGGER set_coupons_updated_at BEFORE UPDATE ON coupons
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE bundles ENABLE ROW LEVEL SECURITY;
ALTER TABLE bundle_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_seats ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE account_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_ticket_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- RLS POLICIES
-- ============================================================================

-- USERS: read/update own row only
CREATE POLICY users_own ON users
  FOR ALL USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY users_admin ON users
  FOR SELECT USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- PRODUCTS: public read
CREATE POLICY products_read ON products
  FOR SELECT USING (status = 'active' OR auth.uid() IN (
    SELECT id FROM users WHERE role IN ('admin', 'support')
  ));

CREATE POLICY products_admin ON products
  FOR ALL USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- PRODUCT VARIANTS: public read active
CREATE POLICY variants_read ON product_variants
  FOR SELECT USING (status = 'active' OR auth.uid() IN (
    SELECT id FROM users WHERE role IN ('admin', 'support')
  ));

CREATE POLICY variants_admin ON product_variants
  FOR ALL USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- BUNDLES: public read active
CREATE POLICY bundles_read ON bundles
  FOR SELECT USING (status = 'active' OR auth.uid() IN (
    SELECT id FROM users WHERE role IN ('admin', 'support')
  ));

CREATE POLICY bundles_admin ON bundles
  FOR ALL USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- BUNDLE ITEMS: public read
CREATE POLICY bundle_items_read ON bundle_items
  FOR SELECT USING (TRUE);

CREATE POLICY bundle_items_admin ON bundle_items
  FOR ALL USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- SUBSCRIPTIONS: users see only their own
CREATE POLICY subscriptions_own ON subscriptions
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY subscriptions_admin ON subscriptions
  FOR ALL USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- SUBSCRIPTION SEATS: own or admin
CREATE POLICY seats_own ON subscription_seats
  FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM subscriptions WHERE id = subscription_id
    )
  );

CREATE POLICY seats_admin ON subscription_seats
  FOR ALL USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- ORDERS: users see only their own
CREATE POLICY orders_own ON orders
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY orders_admin ON orders
  FOR ALL USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- ORDER ITEMS: via order ownership
CREATE POLICY order_items_own ON order_items
  FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM orders WHERE id = order_id
    )
  );

CREATE POLICY order_items_admin ON order_items
  FOR ALL USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- ACCOUNTS: only assigned users via subscription
CREATE POLICY accounts_assigned ON accounts
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM account_assignments aa
      JOIN subscriptions s ON s.id = aa.subscription_id
      WHERE aa.account_id = accounts.id
        AND s.user_id = auth.uid()
        AND aa.revoked_at IS NULL
    )
  );

CREATE POLICY accounts_admin ON accounts
  FOR ALL USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- ACCOUNT ASSIGNMENTS: own or admin
CREATE POLICY assignments_own ON account_assignments
  FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM subscriptions WHERE id = subscription_id
    )
  );

CREATE POLICY assignments_admin ON account_assignments
  FOR ALL USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- USAGE LOGS: own read, admin all
CREATE POLICY usage_logs_own ON usage_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY usage_logs_admin ON usage_logs
  FOR ALL USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- REFERRALS: referrer sees own
CREATE POLICY referrals_own ON referrals
  FOR SELECT USING (auth.uid() = referrer_id);

CREATE POLICY referrals_admin ON referrals
  FOR ALL USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- AFFILIATE CLICKS: own or admin
CREATE POLICY affiliate_clicks_own ON affiliate_clicks
  FOR SELECT USING (auth.uid() = affiliate_id);

CREATE POLICY affiliate_clicks_admin ON affiliate_clicks
  FOR ALL USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- SUPPORT TICKETS: own or admin/assigned
CREATE POLICY tickets_own ON support_tickets
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY tickets_admin ON support_tickets
  FOR ALL USING (
    auth.uid() IN (SELECT id FROM users WHERE role IN ('admin', 'support'))
  );

-- SUPPORT MESSAGES: own or admin
CREATE POLICY messages_own ON support_ticket_messages
  FOR ALL USING (
    auth.uid() IN (
      SELECT user_id FROM support_tickets WHERE id = ticket_id
    ) OR auth.uid() = sender_id
  );

CREATE POLICY messages_admin ON support_ticket_messages
  FOR ALL USING (
    auth.uid() IN (SELECT id FROM users WHERE role IN ('admin', 'support'))
  );

-- ADMIN LOGS: admin read only
CREATE POLICY admin_logs_read ON admin_activity_logs
  FOR SELECT USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

CREATE POLICY admin_logs_insert ON admin_activity_logs
  FOR INSERT WITH CHECK (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- EMAIL QUEUE: system only (service role)
CREATE POLICY email_queue_system ON email_queue
  FOR ALL USING (FALSE);

-- NOTIFICATION PREFERENCES: own
CREATE POLICY notification_prefs_own ON notification_preferences
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RATINGS: own insert/update, public read
CREATE POLICY ratings_read ON ratings
  FOR SELECT USING (TRUE);

CREATE POLICY ratings_own ON ratings
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- COUPONS: admin only
CREATE POLICY coupons_admin ON coupons
  FOR ALL USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- ============================================================================
-- AUTO-CREATE USER PROFILE ON SIGNUP
-- ============================================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  referral_code TEXT;
BEGIN
  referral_code := encode(gen_random_bytes(6), 'hex');

  INSERT INTO users (id, email, name, referral_code)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    referral_code
  );

  INSERT INTO notification_preferences (user_id)
  VALUES (NEW.id);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ===== 00002_bakong_payments.sql =====
-- NexusAI Marketplace - Bakong Payment Tables
-- Adds KHQR / Bakong payment processing support

-- ============================================================================
-- PAYMENT TRANSACTIONS (Bakong / KHQR)
-- ============================================================================
CREATE TABLE payment_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount NUMERIC(10,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD' CHECK (currency IN ('USD', 'KHR')),
  bakong_transaction_id TEXT,
  khqr_data TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'expired', 'refunded')),
  expires_at TIMESTAMPTZ NOT NULL,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_payment_transactions_user ON payment_transactions(user_id);
CREATE INDEX idx_payment_transactions_order ON payment_transactions(order_id);
CREATE INDEX idx_payment_transactions_status ON payment_transactions(status);
CREATE INDEX idx_payment_transactions_bakong ON payment_transactions(bakong_transaction_id);

CREATE TRIGGER set_payment_transactions_updated_at BEFORE UPDATE ON payment_transactions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE payment_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY payment_transactions_own ON payment_transactions
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY payment_transactions_admin ON payment_transactions
  FOR ALL USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- Add bakong_reference to orders table for tracking
ALTER TABLE orders ADD COLUMN IF NOT EXISTS bakong_transaction_id TEXT;
CREATE INDEX IF NOT EXISTS idx_orders_bakong ON orders(bakong_transaction_id);

-- ===== 00003_payment_improvements.sql =====
-- NexusAI - Payment system improvements
-- Adds: payment_logs, version column, payment_ref, md5_hash

-- Add version and payment_ref to payment_transactions
ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS version INTEGER DEFAULT 1;
ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS payment_ref TEXT;
ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS md5_hash TEXT;
UPDATE payment_transactions SET payment_ref = order_id WHERE payment_ref IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_payment_transactions_ref ON payment_transactions(payment_ref);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_md5 ON payment_transactions(md5_hash);

-- Payment audit log
CREATE TABLE IF NOT EXISTS payment_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_ref TEXT NOT NULL REFERENCES payment_transactions(payment_ref) ON DELETE CASCADE,
  event TEXT NOT NULL,
  from_status TEXT,
  to_status TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payment_logs_ref ON payment_logs(payment_ref);
CREATE INDEX IF NOT EXISTS idx_payment_logs_created ON payment_logs(created_at DESC);

ALTER TABLE payment_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY payment_logs_admin ON payment_logs
  FOR SELECT USING (
    auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
  );

-- Add bakong_transaction_id to orders if missing
ALTER TABLE orders ADD COLUMN IF NOT EXISTS bakong_transaction_id TEXT;
CREATE INDEX IF NOT EXISTS idx_orders_bakong ON orders(bakong_transaction_id);

-- ===== 00004_payment_idempotency.sql =====
-- Payment improvements: idempotency, indexing, sessions, dead letter

-- 1. Composite unique constraint on payment_logs (idempotency)
DELETE FROM payment_logs a USING payment_logs b
  WHERE a.id < b.id AND a.payment_ref = b.payment_ref AND a.event = b.event;
ALTER TABLE payment_logs ADD CONSTRAINT payment_logs_unique_event UNIQUE (payment_ref, event);

-- 2. GIN index on orders.metadata for JSON queries
CREATE INDEX IF NOT EXISTS idx_orders_metadata_gin ON orders USING GIN (metadata);

-- 3. GIN index on payment_transactions metadata
ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;
CREATE INDEX IF NOT EXISTS idx_payment_txn_metadata_gin ON payment_transactions USING GIN (metadata);

-- 4. Index for expiry scans
CREATE INDEX IF NOT EXISTS idx_payment_txn_expiry ON payment_transactions (status, expires_at);

-- 5. Payment sessions table
CREATE TABLE IF NOT EXISTS payment_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_ref TEXT NOT NULL REFERENCES payment_transactions(payment_ref) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ip_address TEXT,
  user_agent TEXT,
  trace_id TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_payment_sessions_ref ON payment_sessions (payment_ref);
CREATE INDEX IF NOT EXISTS idx_payment_sessions_user ON payment_sessions (user_id);
ALTER TABLE payment_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY payment_sessions_own ON payment_sessions
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY payment_sessions_admin ON payment_sessions
  FOR ALL USING (auth.uid() IN (SELECT id FROM users WHERE role = 'admin'));

-- 6. Dead letter queue
CREATE TABLE IF NOT EXISTS dead_letter_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_ref TEXT REFERENCES payment_transactions(payment_ref) ON DELETE CASCADE,
  order_id TEXT,
  reason TEXT NOT NULL,
  last_error TEXT,
  attempts INTEGER DEFAULT 0,
  context JSONB DEFAULT '{}'::jsonb,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'resolved', 'ignored')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_dlq_status ON dead_letter_queue (status);
ALTER TABLE dead_letter_queue ENABLE ROW LEVEL SECURITY;
CREATE POLICY dead_letter_queue_admin ON dead_letter_queue
  FOR ALL USING (auth.uid() IN (SELECT id FROM users WHERE role = 'admin'));

-- 7. Add trace_id to payment_transactions
ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS trace_id TEXT;
CREATE INDEX IF NOT EXISTS idx_payment_txn_trace ON payment_transactions (trace_id);

-- 8. Add trace_id to orders
ALTER TABLE orders ADD COLUMN IF NOT EXISTS trace_id TEXT;
CREATE INDEX IF NOT EXISTS idx_orders_trace ON orders (trace_id);

-- 9. Currency validation function
CREATE OR REPLACE FUNCTION validate_payment_amount(amount NUMERIC, currency TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  IF currency = 'KHR' AND amount < 100 THEN
    RETURN FALSE;
  END IF;
  IF currency = 'USD' AND amount < 0.01 THEN
    RETURN FALSE;
  END IF;
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- ===== 00005_outbox_provider.sql =====
-- Outbox pattern + provider abstraction support

-- Outbox table for atomic event processing
CREATE TABLE IF NOT EXISTS outbox (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  aggregate_id TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processed', 'failed')),
  retry_count INTEGER DEFAULT 0,
  max_retries INTEGER DEFAULT 5,
  last_error TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  processed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_outbox_status ON outbox (status, created_at);
ALTER TABLE outbox ENABLE ROW LEVEL SECURITY;
CREATE POLICY outbox_admin ON outbox FOR ALL USING (
  auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
);

-- Payment provider registry
CREATE TABLE IF NOT EXISTS payment_provider_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL UNIQUE CHECK (provider IN ('BAKONG', 'KHPAY', 'ABA', 'WING')),
  is_active BOOLEAN DEFAULT TRUE,
  priority INTEGER DEFAULT 0,
  config JSONB DEFAULT '{}'::jsonb,
  last_health_check TIMESTAMPTZ,
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_provider_active ON payment_provider_config (is_active, priority);
ALTER TABLE payment_provider_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY provider_admin ON payment_provider_config FOR ALL USING (
  auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
);

-- Insert default Bakong provider
INSERT INTO payment_provider_config (provider, is_active, priority, config)
VALUES ('BAKONG', TRUE, 1, '{"name": "Bakong KHQR"}')
ON CONFLICT (provider) DO NOTHING;

-- ===== 00006_skip_locked_crons.sql =====
-- SKIP LOCKED support + additional cron indexes

-- Add skip_locked helper function for advisory locks
CREATE OR REPLACE FUNCTION try_lock_payment(payment_ref TEXT, timeout_ms INTEGER DEFAULT 30000)
RETURNS BOOLEAN AS $$
DECLARE
  lock_key BIGINT;
BEGIN
  lock_key := ('x' || substr(md5(payment_ref), 1, 16))::bit(64)::bigint;
  RETURN pg_try_advisory_lock(lock_key);
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION unlock_payment(payment_ref TEXT)
RETURNS VOID AS $$
DECLARE
  lock_key BIGINT;
BEGIN
  lock_key := ('x' || substr(md5(payment_ref), 1, 16))::bit(64)::bigint;
  PERFORM pg_advisory_unlock(lock_key);
END;
$$ LANGUAGE plpgsql;

-- Index for DLQ cron queries
CREATE INDEX IF NOT EXISTS idx_dlq_retry ON dead_letter_queue (status, attempts, created_at);
