import express from 'express';
import { body, validationResult, query } from 'express-validator';
import { auth } from '../middleware/auth.js';
import { 
  getAllUsers,
  getUserById,
  getUserStats,
  updateUser,
  deleteUser,
  searchUsers
} from '../controllers/userController.js';

const router = express.Router();

// Base route - return available endpoints
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'User Management API',
    endpoints: {
      getAllUsers: 'GET /api/user',
      getUserById: 'GET /api/user/:id',
      getUserStats: 'GET /api/user/:id/stats',
      updateUser: 'PUT /api/user/:id',
      deleteUser: 'DELETE /api/user/:id',
      searchUsers: 'GET /api/user/search?q=query'
    }
  });
});

// Get all users
router.get('/all', [
  auth,
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('search').optional().trim()
], (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
}, getAllUsers);

// Search users
router.get('/search', [
  auth,
  query('q').trim().notEmpty().withMessage('Search query is required'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
], (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
}, searchUsers);

// Get user by ID
router.get('/:id', auth, getUserById);

// Get user statistics
router.get('/:id/stats', auth, getUserStats);

// Update user
router.put('/:id', [
  auth,
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters long'),
  body('email').optional().isEmail().withMessage('Please include a valid email'),
  body('bio').optional().trim().isLength({ max: 500 }).withMessage('Bio cannot exceed 500 characters'),
  body('studySubjects').optional().isArray().withMessage('Study subjects must be an array'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean')
], (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
}, updateUser);

// Delete user (soft delete - deactivate)
router.delete('/:id', auth, deleteUser);

export default router;
