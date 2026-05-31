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
