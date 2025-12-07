import mongoose from 'mongoose';

const streakSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  currentStreak: {
    type: Number,
    default: 0
  },
  longestStreak: {
    type: Number,
    default: 0
  },
  lastActivity: {
    type: Date,
    default: null
  },
  streakStartDate: {
    type: Date,
    default: null
  },
  totalActiveDays: {
    type: Number,
    default: 0
  },
  activitiesLog: [{
    date: {
      type: Date,
      required: true
    },
    activities: [{
      type: {
        type: String,
        enum: ['login', 'quiz', 'notes', 'study_plan', 'chatbot', 'news', 'profile_update'],
        required: true
      },
      timestamp: {
        type: Date,
        default: Date.now
      }
    }]
  }],
  freezeCards: {
    type: Number,
    default: 0 // Number of freeze cards available (like Duolingo)
  },
  achievements: [{
    type: {
      type: String,
      enum: ['first_streak', 'week_warrior', 'month_master', 'dedication_demon', 'comeback_king'],
      required: true
    },
    unlockedAt: {
      type: Date,
      default: Date.now
    }
  }],
  streakHistory: [{
    streak: Number,
    startDate: Date,
    endDate: Date,
    reason: {
      type: String,
      enum: ['missed_day', 'freeze_used', 'ongoing'],
      default: 'missed_day'
    }
  }]
}, {
  timestamps: true
});

// Index for efficient queries
streakSchema.index({ user: 1 }, { unique: true });
streakSchema.index({ lastActivity: 1 });

// Helper method to check if activity was today
streakSchema.methods.hasActivityToday = function() {
  if (!this.lastActivity) return false;
  
  const today = new Date();
  const lastActivity = new Date(this.lastActivity);
  
  return (
    today.getFullYear() === lastActivity.getFullYear() &&
    today.getMonth() === lastActivity.getMonth() &&
    today.getDate() === lastActivity.getDate()
  );
};

// Helper method to check if last activity was yesterday
streakSchema.methods.wasActiveYesterday = function() {
  if (!this.lastActivity) return false;
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const lastActivity = new Date(this.lastActivity);
  
  return (
    yesterday.getFullYear() === lastActivity.getFullYear() &&
    yesterday.getMonth() === lastActivity.getMonth() &&
    yesterday.getDate() === lastActivity.getDate()
  );
};

// Helper method to get days since last activity
streakSchema.methods.daysSinceLastActivity = function() {
  if (!this.lastActivity) return Infinity;
  
  const today = new Date();
  const lastActivity = new Date(this.lastActivity);
  const diffTime = today.getTime() - lastActivity.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
};

// Helper method to update streak
streakSchema.methods.updateStreak = async function(activityType) {
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0]; // YYYY-MM-DD
  
  // Check if already logged activity today
  if (this.hasActivityToday()) {
    // Add activity to today's log if not already present
    const todayLog = this.activitiesLog.find(log => 
      log.date.toISOString().split('T')[0] === todayStr
    );
    
    if (todayLog && !todayLog.activities.some(a => a.type === activityType)) {
      todayLog.activities.push({
        type: activityType,
        timestamp: new Date()
      });
      await this.save();
    }
    return this; // No streak update needed
  }
  
  const daysSinceLastActivity = this.daysSinceLastActivity();
  
  if (daysSinceLastActivity === 0) {
    // Already updated today
    return this;
  } else if (daysSinceLastActivity === 1) {
    // Continuing streak
    this.currentStreak += 1;
  } else if (daysSinceLastActivity > 1) {
    // Streak broken, start new streak
    if (this.currentStreak > 0) {
      // Save previous streak to history
      this.streakHistory.push({
        streak: this.currentStreak,
        startDate: this.streakStartDate,
        endDate: this.lastActivity,
        reason: 'missed_day'
      });
    }
    this.currentStreak = 1;
    this.streakStartDate = today;
  } else {
    // First time activity
    this.currentStreak = 1;
    this.streakStartDate = today;
  }
  
  // Update longest streak
  if (this.currentStreak > this.longestStreak) {
    this.longestStreak = this.currentStreak;
  }
  
  // Update last activity
  this.lastActivity = today;
  this.totalActiveDays += 1;
  
  // Add to activities log
  this.activitiesLog.push({
    date: today,
    activities: [{
      type: activityType,
      timestamp: new Date()
    }]
  });
  
  // Keep only last 30 days of activity log
  if (this.activitiesLog.length > 30) {
    this.activitiesLog = this.activitiesLog.slice(-30);
  }
  
  // Check for achievements
  await this.checkAchievements();
  
  await this.save();
  return this;
};

// Helper method to check and unlock achievements
streakSchema.methods.checkAchievements = function() {
  const newAchievements = [];
  const existingTypes = this.achievements.map(a => a.type);
  
  // First streak achievement
  if (this.currentStreak >= 1 && !existingTypes.includes('first_streak')) {
    newAchievements.push({ type: 'first_streak' });
  }
  
  // Week warrior (7 days)
  if (this.currentStreak >= 7 && !existingTypes.includes('week_warrior')) {
    newAchievements.push({ type: 'week_warrior' });
  }
  
  // Month master (30 days)
  if (this.currentStreak >= 30 && !existingTypes.includes('month_master')) {
    newAchievements.push({ type: 'month_master' });
  }
  
  // Dedication demon (100 days)
  if (this.currentStreak >= 100 && !existingTypes.includes('dedication_demon')) {
    newAchievements.push({ type: 'dedication_demon' });
  }
  
  // Comeback king (started new streak after losing one)
  if (this.streakHistory.length > 0 && this.currentStreak >= 3 && !existingTypes.includes('comeback_king')) {
    newAchievements.push({ type: 'comeback_king' });
  }
  
  this.achievements.push(...newAchievements);
  return newAchievements;
};

const Streak = mongoose.model('Streak', streakSchema);

export default Streak;
