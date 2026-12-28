import { rateLimit } from 'express-rate-limit';

export const globalApiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  limit: 180,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: (req) =>
    req.path === '/health' ||
    req.path === '/stream' ||
    req.path === '/admin/stream',
  message: {
    success: false,
    message: 'Too many requests. Please slow down and try again shortly.',
  },
});

export const submissionLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many submissions. Please wait a minute before trying again.',
  },
});

export const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again in 15 minutes.',
  },
});

// Raised to 35/min to avoid unfairly blocking viewers sharing mobile carrier CGNAT IPs (AUDIT.md S4)
export const voteLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  limit: 35,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many vote attempts. Please wait a minute before trying again.',
  },
});