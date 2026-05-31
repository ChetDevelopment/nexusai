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
