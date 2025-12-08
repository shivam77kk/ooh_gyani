import User from '../models/User.js';
import Achievement from '../models/Achievement.js';

// Get user's gamification profile
export const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate('gamification.badges')
            .select('gamification name profileImage');

        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        res.json({
            success: true,
            data: user.gamification
        });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// Award a badge to a user
export const awardBadge = async (req, res) => {
    try {
        const { badgeId } = req.body;
        const userId = req.user._id;

        const user = await User.findById(userId);
        const achievement = await Achievement.findById(badgeId);

        if (!achievement) {
            return res.status(404).json({ success: false, error: 'Achievement not found' });
        }

        // Check if already awarded
        if (user.gamification.badges.includes(badgeId)) {
            return res.status(400).json({ success: false, error: 'Badge already awarded' });
        }

        user.gamification.badges.push(badgeId);
        user.gamification.points += achievement.points;
        await user.save();

        res.json({
            success: true,
            data: {
                badges: user.gamification.badges,
                points: user.gamification.points,
                newBadge: achievement
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// Update points manually (for other actions)
export const updatePoints = async (req, res) => {
    try {
        const { points } = req.body;
        const userId = req.user._id;

        const user = await User.findById(userId);
        user.gamification.points += points;

        // Level up logic (simple example: every 100 points is a level)
        const newLevel = Math.floor(user.gamification.points / 100) + 1;
        if (newLevel > user.gamification.level) {
            user.gamification.level = newLevel;
        }

        await user.save();

        res.json({
            success: true,
            data: {
                points: user.gamification.points,
                level: user.gamification.level
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};
