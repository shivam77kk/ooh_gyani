import mongoose from 'mongoose';

const studyPlanSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  subject: {
    type: String,
    required: true,
    trim: true
  },
  studyHours: {
    type: Number,
    required: true,
    min: 1
  },
  deadline: {
    type: Date,
    required: true
  },
  currentLevel: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'intermediate'
  },
  studyGoals: {
    type: String,
    trim: true,
    maxLength: 500
  },
  preferredStudyTime: {
    type: String,
    enum: ['morning', 'afternoon', 'evening', 'night', 'flexible'],
    default: 'flexible'
  },
  learningStyle: {
    type: String,
    enum: ['visual', 'auditory', 'kinesthetic', 'reading', 'mixed'],
    default: 'mixed'
  },
  planContent: {
    type: String,
    required: true
  },
  completedHours: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  adjustments: [{
    originalPlan: String,
    completedHours: Number,
    strugglingAreas: String,
    newDeadline: Date,
    adjustmentReason: String,
    adjustedPlan: String,
    adjustedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Index for efficient queries
studyPlanSchema.index({ user: 1, createdAt: -1 });
studyPlanSchema.index({ user: 1, subject: 1 });
studyPlanSchema.index({ user: 1, isActive: 1 });

const StudyPlan = mongoose.model('StudyPlan', studyPlanSchema);

export default StudyPlan;
