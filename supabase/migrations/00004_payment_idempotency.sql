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
