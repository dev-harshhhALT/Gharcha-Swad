// path: /src/middleware/rateLimit.ts
/**
 * In-memory rate limiter for Next.js API routes
 * Tracks requests per IP with configurable windows and limits
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

// Global store (persists across API calls in the same server instance)
const stores = new Map<string, Map<string, RateLimitEntry>>();

interface RateLimitConfig {
  /** Unique name for this limiter (e.g. 'login', 'orders') */
  name: string;
  /** Max requests allowed within the window */
  maxRequests: number;
  /** Time window in seconds */
  windowSeconds: number;
}

function getStore(name: string): Map<string, RateLimitEntry> {
  if (!stores.has(name)) {
    stores.set(name, new Map());
  }
  return stores.get(name)!;
}

/**
 * Get client IP from request
 */
function getClientIP(req: any): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || '127.0.0.1';
}

/**
 * Check rate limit for a given key
 * Returns { allowed, remaining, resetIn }
 */
export function checkRateLimit(
  config: RateLimitConfig,
  key: string
): { allowed: boolean; remaining: number; resetIn: number } {
  const store = getStore(config.name);
  const now = Date.now();
  const entry = store.get(key);

  // Clean expired entries periodically (every 100th check)
  if (Math.random() < 0.01) {
    for (const [k, v] of store.entries()) {
      if (v.resetAt < now) store.delete(k);
    }
  }

  if (!entry || entry.resetAt < now) {
    // First request or window expired
    store.set(key, {
      count: 1,
      resetAt: now + config.windowSeconds * 1000,
    });
    return {
      allowed: true,
      remaining: config.maxRequests - 1,
      resetIn: config.windowSeconds,
    };
  }

  if (entry.count >= config.maxRequests) {
    const resetIn = Math.ceil((entry.resetAt - now) / 1000);
    return { allowed: false, remaining: 0, resetIn };
  }

  entry.count++;
  const resetIn = Math.ceil((entry.resetAt - now) / 1000);
  return {
    allowed: true,
    remaining: config.maxRequests - entry.count,
    resetIn,
  };
}

/**
 * Higher-order rate limit middleware for Next.js API routes
 * Wraps a handler and rejects requests that exceed the limit
 */
export function withRateLimit(config: RateLimitConfig) {
  return (handler: Function) => {
    return async (req: any, res: any) => {
      const ip = getClientIP(req);
      const result = checkRateLimit(config, ip);

      // Set rate limit headers
      res.setHeader('X-RateLimit-Limit', config.maxRequests);
      res.setHeader('X-RateLimit-Remaining', result.remaining);
      res.setHeader('X-RateLimit-Reset', result.resetIn);

      if (!result.allowed) {
        return res.status(429).json({
          error: 'Too many requests',
          message: `Rate limit exceeded. Try again in ${result.resetIn} seconds.`,
          retryAfter: result.resetIn,
        });
      }

      return handler(req, res);
    };
  };
}

// Pre-configured rate limiters
export const loginRateLimit = {
  name: 'login',
  maxRequests: 5,
  windowSeconds: 60,       // 5 attempts per minute
};

export const orderRateLimit = {
  name: 'orders',
  maxRequests: 10,
  windowSeconds: 60,       // 10 orders per minute
};

export const otpRateLimit = {
  name: 'otp',
  maxRequests: 3,
  windowSeconds: 120,      // 3 OTP requests per 2 minutes
};

export const menuPublicRateLimit = {
  name: 'menu-public',
  maxRequests: 60,
  windowSeconds: 60,       // 60 reads per minute
};

export const menuAdminRateLimit = {
  name: 'menu-admin',
  maxRequests: 30,
  windowSeconds: 60,       // 30 mutations per minute
};
