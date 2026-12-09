import rateLimit from 'express-rate-limit';
import { type Request, type Response } from 'express';

// General rate limiter for all /api routes
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 300, // Limit each IP to 300 requests per window
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: (_req: Request, res: Response) => ({
    status: 'fail',
    message: res.__('TOO_MANY_REQUESTS')
  })
});

// Stricter rate limiter for authentication & password reset routes
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 20, // Limit each IP to 20 auth attempts per window
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: (_req: Request, res: Response) => ({
    status: 'fail',
    message: res.__('TOO_MANY_AUTH_ATTEMPTS')
  })
});
