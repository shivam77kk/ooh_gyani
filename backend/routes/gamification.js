import express from 'express';
import { auth } from '../middleware/auth.js';
import { getProfile, awardBadge, updatePoints } from '../controllers/gamificationController.js';

const router = express.Router();

router.get('/profile', auth, getProfile);
router.post('/award', auth, awardBadge);
router.post('/points', auth, updatePoints);

export default router;
