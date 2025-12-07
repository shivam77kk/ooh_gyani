import express from 'express';
import { body, validationResult } from 'express-validator';
import { auth } from '../middleware/auth.js';
import * as chatbotController from '../controllers/chatbotController.js';

const router = express.Router();

// Base route - return available endpoints
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Chatbot API',
    endpoints: {
      ask: 'POST /api/chatbot/ask',
      explain: 'POST /api/chatbot/explain',
      generateQuiz: 'POST /api/chatbot/quiz'
    }
  });
});

// Ask chatbot
router.post('/ask', [
  auth,
  body('question')
    .trim()
    .notEmpty()
    .withMessage('Question is required')
    .isLength({ max: 1000 })
    .withMessage('Question cannot exceed 1000 characters'),
  body('context')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Context cannot exceed 500 characters')
], (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
}, chatbotController.askChatbot);

// Explain topic
router.post('/explain', [
  auth,
  body('topic')
    .trim()
    .notEmpty()
    .withMessage('Topic is required')
    .isLength({ max: 200 })
    .withMessage('Topic cannot exceed 200 characters'),
  body('level')
    .optional()
    .isIn(['beginner', 'intermediate', 'advanced'])
    .withMessage('Level must be beginner, intermediate, or advanced'),
  body('subject')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Subject cannot exceed 50 characters')
], (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
}, chatbotController.explainTopic);

// Generate quiz
router.post('/quiz', [
  auth,
  body('topic')
    .trim()
    .notEmpty()
    .withMessage('Topic is required')
    .isLength({ max: 200 })
    .withMessage('Topic cannot exceed 200 characters'),
  body('questionCount')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Question count must be between 1 and 10'),
  body('difficulty')
    .optional()
    .isIn(['easy', 'medium', 'hard'])
    .withMessage('Difficulty must be easy, medium, or hard')
], (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
}, chatbotController.generateQuiz);

export default router;

