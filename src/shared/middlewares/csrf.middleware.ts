import crypto from 'crypto';
import { type NextFunction, type Request, type Response } from 'express';
import AppError from '../utils/appError';

const CSRF_COOKIE_NAME = 'csrf_token';
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

const getCsrfSecret = (): string =>
  process.env.CSRF_SECRET ||
  process.env.JWT_SECRET_KEY ||
  'dev-csrf-fallback-secret';

const signToken = (rawToken: string): string => {
  const signature = crypto
    .createHmac('sha256', getCsrfSecret())
    .update(rawToken)
    .digest('hex');
  return `${rawToken}.${signature}`;
};

const safeEqual = (a: string, b: string): boolean => {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

const isValidSignedToken = (token: string): boolean => {
  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [rawToken, providedSig] = parts;
  if (!rawToken || !providedSig) return false;

  const expectedSig = crypto
    .createHmac('sha256', getCsrfSecret())
    .update(rawToken)
    .digest('hex');

  return safeEqual(providedSig, expectedSig);
};

// @desc   Issue a signed Anti-CSRF token (HttpOnly cookie + JSON response)
// @route  GET /api/v1/csrf-token
// @access public
export const getCsrfToken = (_req: Request, res: Response): void => {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const signedToken = signToken(rawToken);
  const isProd =
    process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

  res.cookie(CSRF_COOKIE_NAME, signedToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  });

  res.status(200).json({
    status: 'success',
    csrfToken: signedToken
  });
};

// @desc   Verify Signed Double-Submit Cookie Anti-CSRF token on state-changing requests only
export const csrfProtection = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  // Skip safe / read-only HTTP methods (GET, HEAD, OPTIONS)
  if (SAFE_METHODS.has(req.method.toUpperCase())) {
    return next();
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken =
    req.headers['x-csrf-token'] ?? req.headers['x-xsrf-token'];

  if (
    typeof cookieToken !== 'string' ||
    typeof headerToken !== 'string' ||
    !safeEqual(cookieToken, headerToken) ||
    !isValidSignedToken(headerToken)
  ) {
    return next(new AppError('Invalid or missing CSRF token', 403));
  }

  next();
};
