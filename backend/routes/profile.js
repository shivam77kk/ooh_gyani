import express from 'express';
import { body, validationResult } from 'express-validator';
import { auth } from '../middleware/auth.js';
import { upload } from '../config/cloudinary.js';
import { 
  getProfile, 
  updateProfile, 
  updateProfileImage, 
  deleteProfileImage 
} from '../controllers/profileController.js';

const router = express.Router();

// Get profile
router.get('/', auth, getProfile);

// Update profile
router.put('/', [
  auth,
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Name must be at least 2 characters long'),
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Bio cannot exceed 500 characters'),
  body('studySubjects')
    .optional()
    .isArray()
    .withMessage('Study subjects must be an array')
], (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}, updateProfile);

// Update profile image
router.put('/image', auth, upload.single('image'), updateProfileImage);

// Delete profile image
router.delete('/image', auth, deleteProfileImage);

export default router;
