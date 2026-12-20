export const rateLimitCache = new Map();

const CLEANUP_INTERVAL_MS = 60_000;

let lastCleanup = Date.now();

function evictExpired() {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;
  for (const [key, record] of rateLimitCache) {
    if (now > record.resetTime) rateLimitCache.delete(key);
  }
}

/**
 * Extracts the client IP address safely behind Vercel/reverse proxies.
 */
export function getClientIp(req) {
  const forwarded = req?.headers?.get?.('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return req?.headers?.get?.('x-real-ip') || req?.ip || '127.0.0.1';
}

/**
 * Checks if a given key (e.g. `auth:1.2.3.4`) has exceeded its rate limit.
 * @param {string} key - Namespaced rate limit key or IP address.
 * @param {number} maxRequests - Maximum allowed requests in the time window.
 * @param {number} windowMs - The time window in milliseconds.
 * @returns {boolean} - Returns true if allowed, false if rate limited.
 */
export function checkRateLimit(key, maxRequests = 5, windowMs = 60 * 1000) {
  evictExpired();
  const now = Date.now();
  const bucketKey = String(key || 'anonymous');

  if (!rateLimitCache.has(bucketKey)) {
    rateLimitCache.set(bucketKey, { count: 1, resetTime: now + windowMs });
    return true;
  }

  const record = rateLimitCache.get(bucketKey);
  if (now > record.resetTime) {
    rateLimitCache.set(bucketKey, { count: 1, resetTime: now + windowMs });
    return true;
  }

  if (record.count >= maxRequests) {
    return false;
  }

  record.count += 1;
  return true;
}
