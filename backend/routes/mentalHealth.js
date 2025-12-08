import express from 'express';
import { auth } from '../middleware/auth.js';
import { analyzeMood } from '../controllers/mentalHealthController.js';

const router = express.Router();

router.post('/analyze', auth, analyzeMood);

export default router;
