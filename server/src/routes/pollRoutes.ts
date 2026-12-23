import { Router } from 'express';
import { getActivePoll, voteOnPoll } from '../controllers/pollController.js';
import { voteLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/active', getActivePoll);
router.post('/:id/vote', voteLimiter, voteOnPoll);

export default router;