import User from '../models/User.js';
import Note from '../models/Note.js';
import Streak from '../models/Streak.js';
import QuizSession from '../models/QuizSession.js';

// Get all users (Admin only - can add admin check later)
export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;

    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalUsers: total,
          hasNext: page * limit < total,
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get all users error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error fetching users'
    });
  }
};

// Get user by ID
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        user
      }
    });
  } catch (error) {
    console.error('Get user by ID error:', error.message);
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error fetching user'
    });
  }
};

// Update user (by ID - Admin or self)
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, bio, studySubjects, isActive } = req.body;

    // Check if user exists
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Update fields
    if (name !== undefined) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (studySubjects !== undefined) user.studySubjects = studySubjects;
    if (req.body.accessibility !== undefined) user.accessibility = { ...user.accessibility, ...req.body.accessibility };
    if (isActive !== undefined && req.user._id.toString() !== id) {
      // Only allow isActive update if not self (admin feature)
      user.isActive = isActive;
    }

    await user.save();

    res.json({
      success: true,
      message: 'User updated successfully',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          bio: user.bio,
          studySubjects: user.studySubjects,
          profileImage: user.profileImage,
          isActive: user.isActive,
          createdAt: user.createdAt
        }
      }
    });
  } catch (error) {
    console.error('Update user error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error updating user'
    });
  }
};

// Delete user (Admin only)
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Soft delete - set isActive to false instead of deleting
    user.isActive = false;
    await user.save();

    res.json({
      success: true,
      message: 'User deactivated successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error deleting user'
    });
  }
};

// Get user statistics
export const getUserStats = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Get additional stats from other models
    const [noteCount, streak, quizCount] = await Promise.all([
      Note.countDocuments({ user: id }),
      Streak.findOne({ user: id }),
      QuizSession.countDocuments({ user: id, completed: true })
    ]);

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          profileImage: user.profileImage,
          bio: user.bio,
          studySubjects: user.studySubjects,
          createdAt: user.createdAt
        },
        stats: {
          totalNotes: noteCount,
          currentStreak: streak?.currentStreak || 0,
          longestStreak: streak?.longestStreak || 0,
          totalQuizzes: quizCount,
          totalActiveDays: streak?.totalActiveDays || 0
        }
      }
    });
  } catch (error) {
    console.error('Get user stats error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error fetching user statistics'
    });
  }
};

// Search users
export const searchUsers = async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Search query must be at least 2 characters'
      });
    }

    const users = await User.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } }
      ],
      isActive: true
    })
      .select('-password')
      .limit(parseInt(limit))
      .sort({ name: 1 });

    res.json({
      success: true,
      data: {
        users,
        count: users.length
      }
    });
  } catch (error) {
    console.error('Search users error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error searching users'
    });
  }
};

