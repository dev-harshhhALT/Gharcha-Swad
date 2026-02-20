// path: /src/lib/auth.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { generateTokens, verifyToken, TokenPayload } from './jwt';

/**
 * Authentication helpers
 * User session management and token utilities
 */

export interface CreateSessionOptions {
  userId: string;
  role: 'user' | 'admin' | 'super_admin';
  phone?: string;
  username?: string;
}

/**
 * Set session cookies
 */
export function setSessionCookies(res: NextApiResponse, tokens: { accessToken: string; refreshToken: string; expiresIn: number }) {
  const isProduction = process.env.NODE_ENV === 'production';

  res.setHeader('Set-Cookie', [
    `auth-token=${tokens.accessToken}; HttpOnly; Path=/; Max-Age=${tokens.expiresIn}; SameSite=Strict; ${isProduction ? 'Secure;' : ''}`,
    `refresh-token=${tokens.refreshToken}; HttpOnly; Path=/; Max-Age=${30 * 24 * 60 * 60}; SameSite=Strict; ${isProduction ? 'Secure;' : ''}`,
  ]);
}

/**
 * Create user session (generate tokens and set cookies)
 */
export function createSession(
  res: NextApiResponse,
  options: CreateSessionOptions
) {
  const { userId, role, phone, username } = options;

  const tokens = generateTokens({ userId, role, phone, username });
  setSessionCookies(res, tokens);

  return {
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    expiresIn: tokens.expiresIn,
  };
}

/**
 * Destroy user session (clear cookies)
 */
export function destroySession(res: NextApiResponse) {
  res.setHeader('Set-Cookie', [
    'auth-token=; HttpOnly; Path=/; Max-Age=0; SameSite=Strict',
    'refresh-token=; HttpOnly; Path=/; Max-Age=0; SameSite=Strict',
  ]);
}

/**
 * Get user from request (supports both cookies and Authorization header)
 */
export function getUserFromRequest(req: NextApiRequest): TokenPayload & { exp?: number } | null {
  // Check Authorization header first
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    return verifyToken(token) as TokenPayload & { exp?: number } | null;
  }

  // Check cookie
  const cookieToken = req.cookies['auth-token'];
  if (cookieToken) {
    return verifyToken(cookieToken) as TokenPayload & { exp?: number } | null;
  }

  return null;
}

/**
 * Require authentication (middleware helper)
 * Implements sliding window: Refreshes cookie if valid but > 24h old
 */
export function requireAuth(
  req: NextApiRequest,
  res: NextApiResponse
): TokenPayload | null {
  const user = getUserFromRequest(req);

  if (!user) {
    res.status(401).json({
      error: 'Authentication required',
      message: 'Please login to continue',
    });
    return null;
  }

  // Sliding Window: If token expires in less than 5 days (of 7), refresh it
  // This updates the "weekly basis" as long as user is active
  if (user.exp) {
    const now = Math.floor(Date.now() / 1000);
    const timeLeft = user.exp - now;
    const twoDaysSeconds = 2 * 24 * 60 * 60; // 2 days buffer

    // If less than 5 days remaining (assuming 7d life), extend it
    // Actually, let's just refresh if it's nearing expiry, or refresh daily?
    // Let's refresh if < 5 days left (meaning they used 2 days)
    if (timeLeft < 5 * 24 * 60 * 60) {
      // Generate new tokens with FRESH 7 day life
      const tokens = generateTokens({
        userId: user.userId,
        role: user.role,
        phone: user.phone,
        username: user.username
      });
      setSessionCookies(res, tokens);
    }
  }

  return user;
}

/**
 * Require admin role (middleware helper)
 */
export function requireAdmin(
  req: NextApiRequest,
  res: NextApiResponse
): TokenPayload | null {
  const user = requireAuth(req, res); // Reuse requireAuth to get sliding window logic

  if (!user) return null; // Response already sent

  if (user.role !== 'admin' && user.role !== 'super_admin') {
    res.status(403).json({
      error: 'Forbidden',
      message: 'Admin privileges required',
    });
    return null;
  }

  return user;
}

