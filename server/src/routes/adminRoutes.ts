import { Router } from "express";
import { loginAdmin, changeAdminPassword } from "../controllers/adminAuthController.js";
import {
	getAdminSubmissions,
	updateSubmissionStatus,
	getTopicsSummary,
} from "../controllers/submissionController.js";
import {
    createPoll,
    getAdminPolls,
    activatePoll,
    closePoll,
  } from '../controllers/pollController.js';
import { requireAdmin } from "../middleware/requireAdmin.js";
import { adminLoginLimiter } from "../middleware/rateLimiter.js";
import { streamAdminEvents } from '../controllers/streamController.js';

const router = Router();

// Public login endpoint (rate-limited)
router.post("/login", adminLoginLimiter, loginAdmin);
router.post('/change-password', adminLoginLimiter, changeAdminPassword);

// All routes below require a valid admin JWT
router.use(requireAdmin);

router.get('/stream', streamAdminEvents);

router.get("/submissions", getAdminSubmissions);
router.patch("/submissions/:id", updateSubmissionStatus);

router.post('/polls', createPoll);
router.get('/polls', getAdminPolls);
router.patch('/polls/:id/activate', activatePoll);
router.patch('/polls/:id/close', closePoll);

router.get('/topics/summary', getTopicsSummary);

export default router;
