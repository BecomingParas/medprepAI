import { Request, Response, NextFunction } from 'express';
import {
  getAuthenticatedUser,
  AuthorizationError,
  type AuthenticatedUser,
} from '@sass-project/auth';

/**
 * Extended Express Request with authenticated user
 */
export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

/**
 * Express middleware to require authentication using Better Auth
 * Converts Express request to Headers and validates session
 */
export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    // Convert Express headers to Headers object for Better Auth
    const headers = new Headers();
    Object.entries(req.headers).forEach(([key, value]) => {
      if (typeof value === 'string') {
        headers.set(key, value);
      } else if (Array.isArray(value) && value.length > 0) {
        headers.set(key, value[0]);
      }
    });

    // If cookies were parsed by cookie-parser, reconstruct the cookie header
    // Better Auth needs the raw cookie header to read the session token
    if (req.cookies && Object.keys(req.cookies).length > 0 && !headers.has('cookie')) {
      const cookieHeader = Object.entries(req.cookies)
        .map(([key, value]) => `${key}=${value}`)
        .join('; ');
      headers.set('cookie', cookieHeader);
    }

    // Get authenticated user from Better Auth session
    const user = await getAuthenticatedUser(headers);

    // Attach user to request for downstream handlers
    (req as AuthenticatedRequest).user = user;

    return next();
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return res.status(error.status).json({
        error: error.message,
      });
    }

    console.error('[Auth] Authentication error:', error);
    return res.status(500).json({
      error: 'Authentication failed',
    });
  }
}
