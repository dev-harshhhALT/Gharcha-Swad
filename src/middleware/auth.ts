// path: /src/middleware/auth.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { verifyToken, TokenPayload } from '@/lib/jwt';

/**
 * Authentication Middleware
 * Protects API routes from unauthorized access
 */

export interface AuthenticatedRequest extends NextApiRequest {
  user?: TokenPayload;
}

export type AuthHandler = (
  req: AuthenticatedRequest,
  res: NextApiResponse
) => Promise<void> | void;

/**
 * Extract token from request
 * Supports both Authorization header and cookies
 */
function extractToken(req: NextApiRequest): string | null {
  // Check Authorization header (Bearer token)
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  // Check cookies
  const cookieToken = req.cookies['auth-token'];
  if (cookieToken) {
    return cookieToken;
  }

  return null;
}

/**
 * Middleware: Require authentication
 * Verifies JWT token and attaches user to request
 */
export function requireAuth(handler: AuthHandler) {
  return async (req: AuthenticatedRequest, res: NextApiResponse) => {
    const token = extractToken(req);

    if (!token) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'No token provided',
      });
    }

    const decoded = verifyToken(token);

    if (!decoded) {
      return res.status(401).json({
        error: 'Invalid token',
        message: 'Token is invalid or expired',
      });
    }

    // Attach user to request
    req.user = decoded;

    return handler(req, res);
  };
}

/**
 * Middleware: Require admin role
 * Verifies JWT token and checks for admin/super_admin role
 */
export function requireAdmin(handler: AuthHandler) {
  return async (req: AuthenticatedRequest, res: NextApiResponse) => {
    const token = extractToken(req);

    if (!token) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'No token provided',
      });
    }

    const decoded = verifyToken(token);

    if (!decoded) {
      return res.status(401).json({
        error: 'Invalid token',
        message: 'Token is invalid or expired',
      });
    }

    // Check admin role
    if (decoded.role !== 'admin' && decoded.role !== 'super_admin') {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Admin privileges required',
      });
    }

    // Attach user to request
    req.user = decoded;

    return handler(req, res);
  };
}

/**
 * Middleware: Require specific role
 */
export function requireRole(allowedRoles: string[]) {
  return (handler: AuthHandler) => {
    return async (req: AuthenticatedRequest, res: NextApiResponse) => {
      const token = extractToken(req);

      if (!token) {
        return res.status(401).json({
          error: 'Authentication required',
          message: 'No token provided',
        });
      }

      const decoded = verifyToken(token);

      if (!decoded) {
        return res.status(401).json({
          error: 'Invalid token',
          message: 'Token is invalid or expired',
        });
      }

      // Check if user has required role
      if (!allowedRoles.includes(decoded.role)) {
        return res.status(403).json({
          error: 'Forbidden',
          message: `Required role: ${allowedRoles.join(' or ')}`,
        });
      }

      req.user = decoded;

      return handler(req, res);
    };
  };
}

/**
 * Optional authentication
 * Attaches user if token is valid, but doesn't require it
 */
export function optionalAuth(handler: AuthHandler) {
  return async (req: AuthenticatedRequest, res: NextApiResponse) => {
    const token = extractToken(req);

    if (token) {
      const decoded = verifyToken(token);
      if (decoded) {
        req.user = decoded;
      }
    }

    return handler(req, res);
  };
}
