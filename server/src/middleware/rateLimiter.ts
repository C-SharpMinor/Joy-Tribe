import {rateLimit} from 'express-rate-limit';

export const submissionLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many submissions. Please wait a minute before trying again.',
  },
});