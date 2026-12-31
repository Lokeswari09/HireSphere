import { RateLimitError } from '../../core/errors.js';

export function createRateLimitMiddleware({
  max = 120,
  windowMs = 60_000,
  clock = null,
  keyFor = (ctx) => String(ctx.headers['x-forwarded-for'] || ctx.headers['x-real-ip'] || 'local'),
} = {}) {
  const buckets = new Map();
  const now = () => (clock ? clock.timestamp() : Date.now());

  return async function rateLimit(ctx) {
    const key = keyFor(ctx);
    const time = now();
    let bucket = buckets.get(key);
    if (!bucket || time >= bucket.resetAt) {
      bucket = { count: 0, resetAt: time + windowMs };
      buckets.set(key, bucket);
    }
    bucket.count += 1;
    ctx.responseHeaders['x-ratelimit-limit'] = String(max);
    ctx.responseHeaders['x-ratelimit-remaining'] = String(Math.max(0, max - bucket.count));
    if (bucket.count > max) {
      const retryAfterSeconds = Math.max(1, Math.ceil((bucket.resetAt - time) / 1000));
      ctx.responseHeaders['retry-after'] = String(retryAfterSeconds);
      throw new RateLimitError(retryAfterSeconds);
    }
  };
}
