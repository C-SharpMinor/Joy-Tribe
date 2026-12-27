import { Router } from "express";
import { loginAdmin, changeAdminPassword } from "../controllers/adminAuthController.js";
import {
	getAdminSubmissions,
	updateSubmissionStatus,
	deleteSubmission,
	getTopicsSummary,
} from "../controllers/submissionController.js";
import {
  createPoll,
  getAdminPolls,
  activatePoll,
  closePoll,
  deletePoll,
} from '../controllers/pollController.js';
import { requireAdmin } from "../middleware/requireAdmin.js";
import { adminLoginLimiter } from "../middleware/rateLimiter.js";
import { streamAdminEvents } from '../controllers/streamController.js';

const router = Router();

// Public login endpoint (rate-limited)
router.post("/login", adminLoginLimiter, loginAdmin);

// All routes below require a valid admin JWT
router.use(requireAdmin);

router.post('/change-password', adminLoginLimiter, changeAdminPassword);

router.get('/stream', streamAdminEvents);

router.get("/submissions", getAdminSubmissions);
router.patch("/submissions/:id", updateSubmissionStatus);
router.delete("/submissions/:id", deleteSubmission);

router.post('/polls', createPoll);
router.get('/polls', getAdminPolls);
router.patch('/polls/:id/activate', activatePoll);
router.patch('/polls/:id/close', closePoll);
router.delete('/polls/:id', deletePoll);

router.get('/topics/summary', getTopicsSummary);

export default router;
