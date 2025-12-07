import mongoose from 'mongoose';

const problemSetSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true
  },
  subject: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  problems: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Problem'
  }],
  status: {
    type: String,
    enum: ['generating', 'ready', 'completed'],
    default: 'generating'
  },
  totalProblems: {
    type: Number,
    default: 0
  },
  completedProblems: {
    type: Number,
    default: 0
  },
  averageScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  }
}, {
  timestamps: true
});

problemSetSchema.index({ user: 1, createdAt: -1 });
problemSetSchema.index({ status: 1, subject: 1 });

const ProblemSet = mongoose.model('ProblemSet', problemSetSchema);

export default ProblemSet;

