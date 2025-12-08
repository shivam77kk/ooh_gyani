import express from 'express';
import { auth } from '../middleware/auth.js';
import { body, param, validationResult } from 'express-validator';
import * as debateController from '../controllers/debateController.js';

const router = express.Router();

// Validation middleware
const validateDebateStart = [
  body('topic')
    .trim()
    .notEmpty()
    .withMessage('Topic is required')
    .isLength({ max: 200 })
    .withMessage('Topic cannot exceed 200 characters'),
  body('position')
    .isIn(['for', 'against'])
    .withMessage('Position must be either "for" or "against"'),
  body('difficulty')
    .optional()
    .isIn(['easy', 'medium', 'hard'])
    .withMessage('Difficulty must be easy, medium, or hard')
];

const validateDebateTurn = [
  param('id')
    .isMongoId()
    .withMessage('Invalid debate ID'),
  body('argument')
    .trim()
    .notEmpty()
    .withMessage('Argument is required')
    .isLength({ max: 1000 })
    .withMessage('Argument cannot exceed 1000 characters')
];

const validateId = [
  param('id')
    .isMongoId()
    .withMessage('Invalid ID format')
];

// Base route
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Debate API',
    endpoints: {
      start: 'POST /api/debates/start',
      submitTurn: 'POST /api/debates/:id/turn',
      realtimeCoaching: 'POST /api/debates/:id/coach',
      realtimeCoaching: 'POST /api/debates/:id/coach',
      getResult: 'GET /api/debates/:id/result',
      analyze: 'POST /api/debates/analyze'
    }
  });
});

// Start debate
router.post('/start', [
  auth,
  ...validateDebateStart
], (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
}, debateController.startDebate);

// Submit turn
router.post('/:id/turn', [
  auth,
  ...validateDebateTurn
], (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
}, debateController.submitTurn);

// Get result
router.get('/:id/result', [
  auth,
  ...validateId
], (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
}, debateController.getDebateResult);

// Analyze argument
router.post('/analyze', auth, debateController.analyzeArgument);

// Real-time coaching
router.post(
  '/:id/coach',
  auth,
  [
    param('id').isMongoId().withMessage('Invalid debate ID'),
    body('text').isString().notEmpty().withMessage('Text is required')
  ],
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    next();
  },
  debateController.getRealTimeCoaching
);

export default router;
