import { NextApiRequest, NextApiResponse } from 'next'

interface RateLimitStore {
  [key: string]: { count: number; resetAt: number }
}

const store: RateLimitStore = {}

/**
 * Get client IP address from request
 */
export function getClientIP(req: NextApiRequest): string {
  const forwarded = req.headers['x-forwarded-for']
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim()
  }
  return req.socket.remoteAddress || 'unknown'
}

/**
 * Rate limiter middleware with configurable window and limit
 * @param limit - Max requests per window
 * @param windowMs - Time window in milliseconds
 * @param keyGenerator - Function to generate rate limit key (default: IP)
 */
export function rateLimit(
  limit: number = 100,
  windowMs: number = 60000,
  keyGenerator?: (req: NextApiRequest) => string
) {
  return (req: NextApiRequest, res: NextApiResponse, next: () => void) => {
    const key = keyGenerator ? keyGenerator(req) : getClientIP(req)
    const now = Date.now()

    // Initialize or reset if window expired
    if (!store[key] || store[key].resetAt < now) {
      store[key] = {
        count: 0,
        resetAt: now + windowMs,
      }
    }

    const record = store[key]
    record.count++

    // Set rate limit headers
    res.setHeader('X-RateLimit-Limit', limit)
    res.setHeader('X-RateLimit-Remaining', Math.max(0, limit - record.count))
    res.setHeader('X-RateLimit-Reset', record.resetAt)

    // Check if limit exceeded
    if (record.count > limit) {
      res.status(429).json({
        error: 'Too many requests',
        message: `Rate limit exceeded. Try again in ${Math.ceil((record.resetAt - now) / 1000)}s`,
        retryAfter: Math.ceil((record.resetAt - now) / 1000),
      })
      return
    }

    next()
  }
}

/**
 * Clean up old entries from rate limit store (call periodically)
 */
export function cleanupRateLimitStore() {
  const now = Date.now()
  for (const key in store) {
    if (store[key].resetAt < now) {
      delete store[key]
    }
  }
}

/**
 * Reset rate limit for specific key
 */
export function resetRateLimit(key: string) {
  delete store[key]
}

/**
 * Get current rate limit info for key
 */
export function getRateLimitInfo(key: string) {
  return store[key] || null
}

/**
 * Per-endpoint rate limiters
 */
export const rateLimitPresets = {
  // Strict: 10 requests per minute
  strict: () => rateLimit(10, 60000),

  // Moderate: 30 requests per minute
  moderate: () => rateLimit(30, 60000),

  // Relaxed: 100 requests per minute
  relaxed: () => rateLimit(100, 60000),

  // Public: 200 requests per minute
  public: () => rateLimit(200, 60000),

  // Webhook: 1000 requests per minute (high volume)
  webhook: () => rateLimit(1000, 60000),
}

/**
 * Cleanup job - run periodically (e.g., every 5 minutes)
 */
setInterval(cleanupRateLimitStore, 5 * 60 * 1000)
