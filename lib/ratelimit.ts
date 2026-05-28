import { Ratelimit } from "@upstash/ratelimit";
import { redis } from "./redis";

const hasRedis = !!process.env.UPSTASH_REDIS_REST_URL && !!process.env.UPSTASH_REDIS_REST_TOKEN;

function makeLimiter(limit: number, window: `${number} ${"s" | "m" | "h" | "d"}`, prefix: string) {
  if (!hasRedis) return null;
  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(limit, window),
    analytics: false,
    prefix,
  });
}

export const registerLimiter = makeLimiter(5, "10 m", "rl:register");
export const loginLimiter = makeLimiter(10, "10 m", "rl:login");
export const createPostLimiter = makeLimiter(60, "1 h", "rl:create_post");

export async function tryLimit(
  limiter: Ratelimit | null,
  identifier: string
): Promise<{ ok: true } | { ok: false; reset: number }> {
  if (!limiter) return { ok: true };
  const res = await limiter.limit(identifier);
  if (res.success) return { ok: true };
  return { ok: false, reset: res.reset };
}
