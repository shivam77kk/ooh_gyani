import mongoose from 'mongoose';

const problemSchema = new mongoose.Schema({
  problemSet: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ProblemSet',
    required: true,
    index: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  prompt: {
    type: String,
    required: true
  },
  answer: {
    type: String,
    required: true
  },
  solution: {
    steps: [{
      step: Number,
      description: String,
      explanation: String
    }]
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  subject: {
    type: String,
    required: true
  },
  attempts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ProblemAttempt'
  }],
  bestScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  }
}, {
  timestamps: true
});

problemSchema.index({ problemSet: 1 });
problemSchema.index({ user: 1, subject: 1 });

const Problem = mongoose.model('Problem', problemSchema);

export default Problem;

