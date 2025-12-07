import User from '../models/User.js';
import { deleteFromCloudinary } from '../config/cloudinary.js';

// Get profile
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        bio: user.bio,
        studySubjects: user.studySubjects,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    console.error('Get profile error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error fetching profile'
    });
  }
};

// Update profile
export const updateProfile = async (req, res) => {
  try {
    const { name, bio, studySubjects } = req.body;
    const updateFields = {};
    
    if (name) updateFields.name = name;
    if (bio !== undefined) updateFields.bio = bio;
    if (studySubjects) updateFields.studySubjects = studySubjects;
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateFields,
      { new: true, runValidators: true }
    );
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        bio: user.bio,
        studySubjects: user.studySubjects
      }
    });
  } catch (error) {
    console.error('Update profile error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error updating profile'
    });
  }
};

// Upload profile image
export const updateProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No image file provided'
      });
    }
    
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    // Delete old image if exists
    if (user.profileImage.public_id) {
      try {
        await deleteFromCloudinary(user.profileImage.public_id);
      } catch (deleteError) {
        console.error('Error deleting old image:', deleteError);
      }
    }
    
    user.profileImage = {
      public_id: req.file.filename,
      url: req.file.path
    };
    
    await user.save();
    
    res.json({
      success: true,
      message: 'Profile image uploaded successfully',
      profileImage: user.profileImage
    });
  } catch (error) {
    console.error('Upload image error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error uploading image'
    });
  }
};

// Delete profile image
export const deleteProfileImage = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    if (!user.profileImage.public_id) {
      return res.status(400).json({
        success: false,
        error: 'No profile image to delete'
      });
    }
    
    try {
      await deleteFromCloudinary(user.profileImage.public_id);
    } catch (deleteError) {
      console.error('Error deleting image from Cloudinary:', deleteError);
    }
    
    user.profileImage = {
      public_id: null,
      url: 'https://res.cloudinary.com/dwgiqozyk/image/upload/v1234567890/default-profile.png'
    };
    
    await user.save();
    
    res.json({
      success: true,
      message: 'Profile image deleted successfully',
      profileImage: user.profileImage
    });
  } catch (error) {
    console.error('Delete image error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error deleting image'
    });
  }
};

