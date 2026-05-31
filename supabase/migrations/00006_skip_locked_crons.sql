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
