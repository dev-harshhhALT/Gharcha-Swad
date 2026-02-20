// path: /src/lib/jwt.ts
import jwt from 'jsonwebtoken';

/**
 * JWT Token Utilities
 * Handles token signing, verification, and refresh
 */

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '30d';

type JwtPayload = object & TokenPayload;

export interface TokenPayload {
  userId: string;
  role: 'user' | 'admin' | 'super_admin';
  phone?: string;
  username?: string;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

/**
 * Sign JWT access token
 */
export function signAccessToken(payload: TokenPayload): string {
  return jwt.sign({ ...payload } as JwtPayload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    issuer: 'gharcha-swad',
    audience: 'gharcha-swad-app',
  });
}

/**
 * Sign JWT refresh token
 */
export function signRefreshToken(payload: TokenPayload): string {
  return jwt.sign({ ...payload } as JwtPayload, JWT_SECRET, {
    expiresIn: JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    issuer: 'gharcha-swad',
    audience: 'gharcha-swad-app',
  });
}

/**
 * Generate both access and refresh tokens
 */
export function generateTokens(payload: TokenPayload): TokenResponse {
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  // Calculate expiry in seconds
  const decoded = jwt.decode(accessToken) as jwt.JwtPayload;
  const expirySeconds = (decoded?.exp || 0) - Math.floor(Date.now() / 1000);

  return {
    accessToken,
    refreshToken,
    expiresIn: expirySeconds,
  };
}

/**
 * Verify JWT token
 */
export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: 'gharcha-swad',
      audience: 'gharcha-swad-app',
    }) as TokenPayload;

    return decoded;
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error(' JWT verification error:', error.message);
    }
    return null;
  }
}

/**
 * Decode token without verification (for debugging)
 */
export function decodeToken(token: string): jwt.JwtPayload | null {
  try {
    const decoded = jwt.decode(token);
    if (typeof decoded === 'string') return null;
    return decoded as jwt.JwtPayload;
  } catch (error) {
    return null;
  }
}

/**
 * Check if token is expired
 */
export function isTokenExpired(token: string): boolean {
  const decoded = decodeToken(token);
  if (!decoded || !decoded.exp) return true;

  const currentTime = Math.floor(Date.now() / 1000);
  return decoded.exp < currentTime;
}

/**
 * Get token expiry time
 */
export function getTokenExpiry(token: string): Date | null {
  const decoded = decodeToken(token);
  if (!decoded || !decoded.exp) return null;

  return new Date(decoded.exp * 1000);
}
