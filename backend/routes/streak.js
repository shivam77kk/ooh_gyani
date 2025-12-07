import express from 'express';
import { auth } from '../middleware/auth.js';
import * as streakController from '../controllers/streakController.js';

const router = express.Router();

// Get streak
router.get('/', auth, streakController.getStreak);

// Record activity
router.post('/activity', auth, streakController.recordActivity);

// Get calendar
router.get('/calendar', auth, streakController.getCalendar);

// Get achievements
router.get('/achievements', auth, streakController.getAchievements);

// Use freeze card
router.post('/freeze', auth, streakController.useFreezeCard);

// Get streak stats
router.get('/stats', auth, streakController.getStreakStats);

export default router;

