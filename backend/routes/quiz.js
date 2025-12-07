import express from 'express';
import { auth } from '../middleware/auth.js';
import * as quizController from '../controllers/quizController.js';

const router = express.Router();

// Base route - return available endpoints
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Quiz API',
    endpoints: {
      generate: 'POST /api/quiz/generate',
      submitAnswer: 'POST /api/quiz/submit-answer',
      complete: 'POST /api/quiz/complete',
      leaderboard: 'GET /api/quiz/leaderboard',
      history: 'GET /api/quiz/history',
      stats: 'GET /api/quiz/stats'
    }
  });
});

// Generate quiz session
router.post('/generate', auth, quizController.generateQuiz);

// Submit answer
router.post('/submit-answer', auth, quizController.submitAnswer);

// Complete quiz
router.post('/complete', auth, quizController.completeQuiz);

// Get leaderboard
router.get('/leaderboard', auth, quizController.getLeaderboard);

// Get quiz history
router.get('/history', auth, quizController.getQuizHistory);

// Get quiz stats
router.get('/stats', auth, quizController.getQuizStats);

export default router;

