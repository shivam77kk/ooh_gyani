import mongoose from 'mongoose';

const quizSessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  quiz: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
    required: true
  },
  score: {
    type: Number,
    default: 0
  },
  totalQuestions: {
    type: Number,
    required: true
  },
  correctAnswers: {
    type: Number,
    default: 0
  },
  completed: {
    type: Boolean,
    default: false
  },
  startedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date
  },
  answers: [{
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true
    },
    selectedOption: {
      type: String,
      required: true
    },
    isCorrect: {
      type: Boolean,
      required: true
    },
    timeSpent: {  // in seconds
      type: Number,
      default: 0
    }
  }],
  timeLimit: {  // in seconds
    type: Number
  },
  timeSpent: {  // in seconds
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Calculate score before saving
quizSessionSchema.pre('save', function(next) {
  if (this.completed && this.isModified('completed')) {
    this.completedAt = Date.now();
    this.score = this.totalQuestions > 0 
      ? Math.round((this.correctAnswers / this.totalQuestions) * 100) 
      : 0;
  }
  next();
});

// Virtual for percentage score
quizSessionSchema.virtual('percentage').get(function() {
  return this.score;
});

// Indexes for better query performance
quizSessionSchema.index({ user: 1, completed: 1 });
quizSessionSchema.index({ quiz: 1 });
quizSessionSchema.index({ completed: 1, completedAt: -1 });

const QuizSession = mongoose.model('QuizSession', quizSessionSchema);

export default QuizSession;
