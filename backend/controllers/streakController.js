import Streak from '../models/Streak.js';

// Get streak
export const getStreak = async (req, res) => {
  try {
    let streak = await Streak.findOne({ user: req.user._id });

    if (!streak) {
      streak = new Streak({ user: req.user._id });
      await streak.save();
    }

    const daysSinceLastActivity = streak.daysSinceLastActivity();

    if (daysSinceLastActivity > 1 && streak.currentStreak > 0) {
      streak.streakHistory.push({
        streak: streak.currentStreak,
        startDate: streak.streakStartDate,
        endDate: streak.lastActivity,
        reason: 'missed_day'
      });
      streak.currentStreak = 0;
      streak.streakStartDate = null;
      await streak.save();
    }

    res.json({
      success: true,
      data: {
        currentStreak: streak.currentStreak,
        longestStreak: streak.longestStreak,
        lastActivity: streak.lastActivity,
        streakStartDate: streak.streakStartDate,
        totalActiveDays: streak.totalActiveDays,
        hasActivityToday: streak.hasActivityToday(),
        daysSinceLastActivity,
        freezeCards: streak.freezeCards,
        achievements: streak.achievements,
        recentActivities: streak.activitiesLog.slice(-7)
      }
    });
  } catch (error) {
    console.error('Get streak error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get streak information',
      error: error.message
    });
  }
};

// Record activity
export const recordActivity = async (req, res) => {
  try {
    const { activityType } = req.body;
    const validActivityTypes = ['login', 'quiz', 'notes', 'study_plan', 'chatbot', 'news', 'profile_update'];

    if (!validActivityTypes.includes(activityType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid activity type'
      });
    }

    let streak = await Streak.findOne({ user: req.user._id });
    if (!streak) {
      streak = new Streak({ user: req.user._id });
    }

    const previousStreak = streak.currentStreak;
    await streak.updateStreak(activityType);

    const newAchievements = streak.achievements.filter(a =>
      new Date(a.unlockedAt).toDateString() === new Date().toDateString()
    );

    res.json({
      success: true,
      message: previousStreak < streak.currentStreak ? 'Streak increased!' : 'Activity recorded!',
      data: {
        currentStreak: streak.currentStreak,
        longestStreak: streak.longestStreak,
        streakIncreased: previousStreak < streak.currentStreak,
        newAchievements,
        totalActiveDays: streak.totalActiveDays,
        hasActivityToday: streak.hasActivityToday()
      }
    });
  } catch (error) {
    console.error('Record activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to record activity',
      error: error.message
    });
  }
};

// Get calendar
export const getCalendar = async (req, res) => {
  try {
    const { year = new Date().getFullYear(), month = new Date().getMonth() + 1 } = req.query;

    const streak = await Streak.findOne({ user: req.user._id });
    if (!streak) {
      return res.json({
        success: true,
        data: {
          calendar: [],
          currentStreak: 0
        }
      });
    }

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const monthActivities = streak.activitiesLog.filter(log => {
      const logDate = new Date(log.date);
      return logDate >= startDate && logDate <= endDate;
    });

    const calendar = [];
    for (let day = 1; day <= endDate.getDate(); day++) {
      const currentDate = new Date(year, month - 1, day);
      const dayActivity = monthActivities.find(log =>
        new Date(log.date).getDate() === day
      );
      calendar.push({
        date: currentDate.toISOString().split('T')[0],
        day,
        hasActivity: !!dayActivity,
        activities: dayActivity ? dayActivity.activities : [],
        isToday: currentDate.toDateString() === new Date().toDateString()
      });
    }

    res.json({
      success: true,
      data: {
        calendar,
        currentStreak: streak.currentStreak,
        month: month,
        year: year
      }
    });
  } catch (error) {
    console.error('Get calendar error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get calendar data',
      error: error.message
    });
  }
};

// Get achievements
export const getAchievements = async (req, res) => {
  try {
    const streak = await Streak.findOne({ user: req.user._id });
    if (!streak) {
      return res.json({
        success: true,
        data: {
          achievements: [],
          availableAchievements: getAvailableAchievements(0, 0)
        }
      });
    }

    const availableAchievements = getAvailableAchievements(streak.currentStreak, streak.streakHistory.length);

    res.json({
      success: true,
      data: {
        achievements: streak.achievements,
        availableAchievements,
        currentStreak: streak.currentStreak,
        longestStreak: streak.longestStreak,
        totalActiveDays: streak.totalActiveDays
      }
    });
  } catch (error) {
    console.error('Get achievements error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get achievements',
      error: error.message
    });
  }
};

// Use freeze card
export const useFreezeCard = async (req, res) => {
  try {
    const streak = await Streak.findOne({ user: req.user._id });
    if (!streak) {
      return res.status(404).json({
        success: false,
        message: 'Streak record not found'
      });
    }

    if (streak.freezeCards <= 0) {
      return res.status(400).json({
        success: false,
        message: 'No freeze cards available'
      });
    }

    const daysSinceLastActivity = streak.daysSinceLastActivity();
    if (daysSinceLastActivity <= 1) {
      return res.status(400).json({
        success: false,
        message: 'No need to use freeze card'
      });
    }

    streak.freezeCards -= 1;
    streak.lastActivity = new Date();
    streak.activitiesLog.push({
      date: new Date(),
      activities: [{
        type: 'freeze_used',
        timestamp: new Date()
      }]
    });

    await streak.save();

    res.json({
      success: true,
      message: 'Freeze card used! Streak maintained.',
      data: {
        currentStreak: streak.currentStreak,
        freezeCards: streak.freezeCards,
        lastActivity: streak.lastActivity
      }
    });
  } catch (error) {
    console.error('Use freeze error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to use freeze card',
      error: error.message
    });
  }
};

// Get streak stats
export const getStreakStats = async (req, res) => {
  try {
    const streak = await Streak.findOne({ user: req.user._id });
    if (!streak) {
      return res.json({
        success: true,
        data: {
          currentStreak: 0,
          longestStreak: 0,
          totalActiveDays: 0,
          averageActivitiesPerDay: 0,
          mostActiveDay: null,
          streakHistory: [],
          activityBreakdown: {}
        }
      });
    }

    const activityBreakdown = {};
    let totalActivities = 0;
    let mostActiveDay = null;
    let maxActivitiesInDay = 0;

    streak.activitiesLog.forEach(log => {
      const activitiesInDay = log.activities.length;
      totalActivities += activitiesInDay;
      if (activitiesInDay > maxActivitiesInDay) {
        maxActivitiesInDay = activitiesInDay;
        mostActiveDay = log.date;
      }
      log.activities.forEach(activity => {
        activityBreakdown[activity.type] = (activityBreakdown[activity.type] || 0) + 1;
      });
    });

    const averageActivitiesPerDay = streak.totalActiveDays > 0 ?
      Math.round((totalActivities / streak.totalActiveDays) * 100) / 100 : 0;

    res.json({
      success: true,
      data: {
        currentStreak: streak.currentStreak,
        longestStreak: streak.longestStreak,
        totalActiveDays: streak.totalActiveDays,
        averageActivitiesPerDay,
        mostActiveDay,
        maxActivitiesInDay,
        streakHistory: streak.streakHistory.slice(-10),
        activityBreakdown,
        freezeCards: streak.freezeCards,
        achievements: streak.achievements.length
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get streak statistics',
      error: error.message
    });
  }
};

// Helper function for achievements
function getAvailableAchievements(currentStreak, hasLostStreak) {
  const achievements = [
    {
      type: 'first_streak',
      name: 'Getting Started',
      description: 'Complete your first day of learning',
      icon: '🌟',
      requirement: 1,
      unlocked: currentStreak >= 1
    },
    {
      type: 'week_warrior',
      name: 'Week Warrior',
      description: 'Maintain a 7-day learning streak',
      icon: '⚡',
      requirement: 7,
      unlocked: currentStreak >= 7
    },
    {
      type: 'month_master',
      name: 'Month Master',
      description: 'Keep learning for 30 consecutive days',
      icon: '🏆',
      requirement: 30,
      unlocked: currentStreak >= 30
    },
    {
      type: 'dedication_demon',
      name: 'Dedication Demon',
      description: 'Achieve an incredible 100-day streak',
      icon: '👹',
      requirement: 100,
      unlocked: currentStreak >= 100
    },
    {
      type: 'comeback_king',
      name: 'Comeback King',
      description: 'Start a new streak after losing one',
      icon: '👑',
      requirement: 3,
      unlocked: hasLostStreak > 0 && currentStreak >= 3
    }
  ];
  return achievements;
}

