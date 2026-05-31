const REQUIRED_ENV_VARS = {
  payment: [
    "BAKONG_TOKEN",
    "BAKONG_ACCOUNT",
    "BAKONG_MERCHANT_NAME",
    "BAKONG_API_BASE",
  ],
  database: [
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
  ],
  email: [
    "RESEND_API_KEY",
  ],
  redis: [
    "UPSTASH_REDIS_REST_URL",
    "UPSTASH_REDIS_REST_TOKEN",
  ],
};

export function validateEnv(): { valid: boolean; missing: string[] } {
  const missing: string[] = [];

  for (const [, vars] of Object.entries(REQUIRED_ENV_VARS)) {
    for (const key of vars) {
      if (!process.env[key]) {
        missing.push(key);
      }
    }
  }

  return { valid: missing.length === 0, missing };
}

export function assertEnv(): void {
  const { valid, missing } = validateEnv();
  if (!valid) {
    throw new Error(
      `Missing required environment variables:\n  ${missing.join("\n  ")}\n\n` +
      "Set them in .env.local or your Vercel project settings."
    );
  }
}
