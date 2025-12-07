import express from 'express';
import { body, validationResult } from 'express-validator';
import { auth } from '../middleware/auth.js';
import * as studyplanController from '../controllers/studyplanController.js';

const router = express.Router();

// Base route - return available endpoints
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Study Plan API',
    endpoints: {
      generate: 'POST /api/studyplan/generate',
      adjust: 'POST /api/studyplan/adjust',
      tips: 'GET /api/studyplan/tips'
    }
  });
});

// Generate study plan
router.post('/generate', [
  auth,
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required')
    .isLength({ max: 100 })
    .withMessage('Subject cannot exceed 100 characters'),
  body('studyHours')
    .isInt({ min: 1, max: 168 })
    .withMessage('Study hours must be between 1 and 168 (hours in a week)'),
  body('deadline')
    .isISO8601()
    .withMessage('Deadline must be a valid date')
    .custom((value) => {
      const deadline = new Date(value);
      const now = new Date();
      if (deadline <= now) {
        throw new Error('Deadline must be in the future');
      }
      return true;
    }),
  body('currentLevel')
    .optional()
    .isIn(['beginner', 'intermediate', 'advanced'])
    .withMessage('Current level must be beginner, intermediate, or advanced'),
  body('studyGoals')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Study goals cannot exceed 500 characters'),
  body('preferredStudyTime')
    .optional()
    .isIn(['morning', 'afternoon', 'evening', 'night', 'flexible'])
    .withMessage('Preferred study time must be morning, afternoon, evening, night, or flexible'),
  body('learningStyle')
    .optional()
    .isIn(['visual', 'auditory', 'kinesthetic', 'reading', 'mixed'])
    .withMessage('Learning style must be visual, auditory, kinesthetic, reading, or mixed')
], (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
}, studyplanController.generateStudyPlan);

// Adjust study plan
router.post('/adjust', [
  auth,
  body('originalPlan')
    .trim()
    .notEmpty()
    .withMessage('Original plan is required'),
  body('completedHours')
    .isInt({ min: 0 })
    .withMessage('Completed hours must be a non-negative integer'),
  body('strugglingAreas')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Struggling areas cannot exceed 500 characters'),
  body('newDeadline')
    .optional()
    .isISO8601()
    .withMessage('New deadline must be a valid date'),
  body('adjustmentReason')
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Adjustment reason cannot exceed 300 characters')
], (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
}, studyplanController.adjustStudyPlan);

// Get study tips
router.get('/tips', auth, studyplanController.getStudyTips);

export default router;

