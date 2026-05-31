import { createServiceRoleClient } from "@/lib/supabase/server";
import { logger } from "@/lib/utils/logger";

const LOCKS = new Map<string, number>();

export async function acquireLock(
  paymentRef: string,
  timeoutMs = 30_000
): Promise<boolean> {
  if (LOCKS.has(paymentRef)) {
    logger.warn({ paymentRef }, "Lock already held in-memory");
    return false;
  }

  const supabase = createServiceRoleClient();

  // Try PostgreSQL advisory lock via the DB function
  const { data, error } = await supabase.rpc("try_lock_payment", {
    payment_ref: paymentRef,
    timeout_ms: timeoutMs,
  });

  if (error || !data) {
    logger.error({ paymentRef, error: error?.message }, "Failed to acquire advisory lock");
    return false;
  }

  if (data) {
    LOCKS.set(paymentRef, Date.now());
    logger.debug({ paymentRef }, "Lock acquired");
    return true;
  }

  logger.warn({ paymentRef }, "Could not acquire lock — another process holds it");
  return false;
}

export function releaseLock(paymentRef: string): void {
  if (!LOCKS.has(paymentRef)) return;

  const supabase = createServiceRoleClient();
  supabase.rpc("unlock_payment", { payment_ref: paymentRef })
    .then(() => {
      LOCKS.delete(paymentRef);
      logger.debug({ paymentRef }, "Lock released");
    })
    .catch((err) => {
      logger.error({ paymentRef, error: err.message }, "Failed to release advisory lock");
    });
}

export function releaseAllLocks(): void {
  for (const ref of LOCKS.keys()) {
    releaseLock(ref);
  }
  LOCKS.clear();
}
