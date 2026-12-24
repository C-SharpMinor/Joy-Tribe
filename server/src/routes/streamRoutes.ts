import { Router } from 'express';
import { streamPublicEvents } from '../controllers/streamController.js';

const router = Router();

router.get('/', streamPublicEvents);

export default router;