import mongoose from 'mongoose';

const quizSessionSchema = new mongoose.Schema({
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
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  questions: [{
    id: Number,
    question: String,
    options: {
      A: String,
      B: String,
      C: String,
      D: String
    },
    correctAnswer: String,
    explanation: String,
    userAnswer: String,
    isCorrect: Boolean
  }],
  score: {
    type: Number,
    default: 0
  },
  totalQuestions: {
    type: Number,
    required: true
  },
  completed: {
    type: Boolean,
    default: false
  },
  timeStarted: {
    type: Date,
    default: Date.now
  },
  timeCompleted: {
    type: Date
  }
}, {
  timestamps: true
});

// Index for efficient queries
quizSessionSchema.index({ user: 1, createdAt: -1 });
quizSessionSchema.index({ user: 1, subject: 1 });

const QuizSession = mongoose.model('QuizSession', quizSessionSchema);

export default QuizSession;
