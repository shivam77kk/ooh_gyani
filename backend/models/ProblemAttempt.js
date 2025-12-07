import mongoose from 'mongoose';

const problemAttemptSchema = new mongoose.Schema({
  problem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Problem',
    required: true,
    index: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  userAnswer: {
    type: String,
    required: true
  },
  isCorrect: {
    type: Boolean,
    default: false
  },
  score: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  feedback: {
    type: String,
    default: ''
  },
  autoGraded: {
    type: Boolean,
    default: false
  },
  gradedAt: {
    type: Date
  }
}, {
  timestamps: true
});

problemAttemptSchema.index({ problem: 1, user: 1, createdAt: -1 });
problemAttemptSchema.index({ user: 1, createdAt: -1 });

const ProblemAttempt = mongoose.model('ProblemAttempt', problemAttemptSchema);

export default ProblemAttempt;

