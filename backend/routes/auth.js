import express from 'express';
import { body, validationResult } from 'express-validator';
import { auth, googleInitiateAuth, googleAuthCallback } from '../middleware/auth.js';
import {
  register,
  login,
  googleLogin,
  getMe,
  logout,
  initiateGoogleAuth,
  googleAuthCallback as googleAuthCallbackController
} from '../controllers/authController.js';

const router = express.Router();

// Base route - return available endpoints
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Authentication API',
    endpoints: {
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      googleInitiate: 'GET /api/auth/google',
      googleCallback: 'GET /api/auth/google/callback',
      googleLogin: 'POST /api/auth/google/token',
      getCurrentUser: 'GET /api/auth/me',
      logout: 'POST /api/auth/logout'
    }
  });
});

// Register route
router.post('/register', [
  body('name')
    .trim()
    .isLength({ min: 2 })
    .withMessage('Name must be at least 2 characters long'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please enter a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number')
], (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
}, register);

// Login
router.post('/login', [
  body('email')
    .isEmail()
    .withMessage('Please enter a valid email'),
  body('password')
    .exists()
    .withMessage('Password is required')
], (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
}, login);

// Google OAuth Login - GET handler (for OAuth redirect flow)
router.get('/google', googleInitiateAuth);

// Google OAuth Login - POST handler (for token-based flow)
router.post('/google', [
  body('tokenId')
    .notEmpty()
    .withMessage('Google token is required')
], (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
}, googleLogin);

// Google OAuth Callback
router.get('/google/callback', googleAuthCallback);

// Get current user
router.get('/me', auth, getMe);

// Logout
router.post('/logout', auth, logout);

export default router;
