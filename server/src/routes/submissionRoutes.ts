import { Router } from 'express';
import { createSubmission } from '../controllers/submissionController.js';
import { submissionLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/', submissionLimiter, createSubmission);

export default router;