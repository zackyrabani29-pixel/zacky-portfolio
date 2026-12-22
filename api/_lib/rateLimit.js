import crypto from 'node:crypto';

const buckets = new Map();

/**
 * Sliding-window per-key rate limiter.
 * Note: In serverless deployments each warm instance holds its own Map;
 * pair with Upstash Redis or Vercel WAF for strict global limits at high traffic.
 */
export function checkRateLimit(key, { max = 5, windowMs = 10 * 60 * 1000, now = Date.now() } = {}) {
  const cutoff = now - windowMs;
  const timestamps = (buckets.get(key) || []).filter((t) => t > cutoff);

  if (timestamps.length >= max) {
    buckets.set(key, timestamps);
    const retryAfterSec = Math.max(1, Math.ceil((timestamps[0] + windowMs - now) / 1000));
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  timestamps.push(now);
  buckets.set(key, timestamps);

  // Light housekeeping
  if (buckets.size > 500) {
    for (const [k, list] of buckets.entries()) {
      const fresh = list.filter((t) => t > cutoff);
      if (fresh.length === 0) buckets.delete(k);
      else buckets.set(k, fresh);
    }
  }

  return { allowed: true, remaining: max - timestamps.length, retryAfterSec: 0 };
}

export function resetRateLimits() {
  buckets.clear();
}

export function hashIp(ip) {
  const salt = process.env.IP_HASH_SALT || 'zacky-portfolio-default-salt';
  return crypto.createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 32);
}
