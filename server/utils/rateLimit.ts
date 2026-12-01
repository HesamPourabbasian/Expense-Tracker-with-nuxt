import type { H3Event } from 'h3'

interface RateLimitBucket {
  count: number
  resetAt: number
}

const buckets = new Map<string, RateLimitBucket>()

function pruneExpired(now: number): void {
  if (buckets.size < 500) return
  for (const [k, v] of buckets) {
    if (v.resetAt <= now) {
      buckets.delete(k)
    }
  }
}

function throwRateLimitExceeded(event: H3Event, resetAt: number, now: number): never {
  const retryAfterSec = Math.max(1, Math.ceil((resetAt - now) / 1000))
  setResponseHeader(event, 'Retry-After', retryAfterSec)
  throw createError({
    statusCode: 429,
    statusMessage: 'تعداد درخواست‌ها بیش از حد مجاز است. لطفاً کمی بعد دوباره تلاش کنید'
  })
}

export function getClientIp(event: H3Event): string {
  return getRequestIP(event, { xForwardedFor: true }) || 'unknown'
}

export function assertRateLimit(
  event: H3Event,
  key: string,
  maxAttempts: number,
  _windowMs: number
): void {
  const now = Date.now()
  pruneExpired(now)

  const bucket = buckets.get(key)
  if (!bucket || bucket.resetAt <= now) return

  if (bucket.count >= maxAttempts) {
    throwRateLimitExceeded(event, bucket.resetAt, now)
  }
}

export function consumeRateLimit(
  event: H3Event,
  key: string,
  maxAttempts: number,
  windowMs: number
): void {
  const now = Date.now()
  pruneExpired(now)

  const bucket = buckets.get(key)
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return
  }

  bucket.count += 1
  if (bucket.count > maxAttempts) {
    throwRateLimitExceeded(event, bucket.resetAt, now)
  }
}

export function clearRateLimit(key: string): void {
  buckets.delete(key)
}
