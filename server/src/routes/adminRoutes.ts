import { Router } from 'express';
import { loginAdmin } from '../controllers/adminAuthController.js';
import {
  getAdminSubmissions,
  updateSubmissionStatus,
} from '../controllers/submissionController.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { adminLoginLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Public login endpoint (rate-limited)
router.post('/login', adminLoginLimiter, loginAdmin);

// All routes below require a valid admin JWT
router.use(requireAdmin);

router.get('/submissions', getAdminSubmissions);
router.patch('/submissions/:id', updateSubmissionStatus);

export default router;