import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

function createRedis() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

function createRatelimit(redis: Redis | null, window: string, max: number, prefix: string) {
  if (!redis) {
    return {
      limit: async () => ({ success: true, limit: max, remaining: max, reset: 0 }),
    };
  }
  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(max, window),
    prefix,
    analytics: true,
  });
}

const redis = createRedis();

export const authRateLimit = createRatelimit(redis, "1 m", 10, "ratelimit:auth");
export const apiRateLimit = createRatelimit(redis, "1 m", 100, "ratelimit:api");
export const webhookRateLimit = createRatelimit(redis, "1 m", 30, "ratelimit:webhook");
export const adminRateLimit = createRatelimit(redis, "1 m", 200, "ratelimit:admin");

type RateLimitResult = {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
};

export async function checkRateLimit(
  identifier: string,
  limiter: { limit: (id: string) => Promise<RateLimitResult> }
): Promise<RateLimitResult> {
  return limiter.limit(identifier);
}

export function getRateLimitHeaders(result: RateLimitResult) {
  return {
    "X-RateLimit-Limit": result.limit.toString(),
    "X-RateLimit-Remaining": result.remaining.toString(),
    "X-RateLimit-Reset": result.reset.toString(),
  };
}
