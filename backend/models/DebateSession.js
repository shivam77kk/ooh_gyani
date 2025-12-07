import mongoose from 'mongoose';

const debateSessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  topic: {
    type: String,
    required: true
  },
  stance: {
    type: String,
    enum: ['for', 'against'],
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'abandoned'],
    default: 'active'
  },
  turns: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DebateTurn'
  }],
  scores: {
    overall: { type: Number, min: 0, max: 100, default: 0 },
    argumentQuality: { type: Number, min: 0, max: 100, default: 0 },
    evidenceUsage: { type: Number, min: 0, max: 100, default: 0 },
    logicalConsistency: { type: Number, min: 0, max: 100, default: 0 }
  },
  startedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
});

debateSessionSchema.index({ user: 1, createdAt: -1 });
debateSessionSchema.index({ status: 1 });

const DebateSession = mongoose.model('DebateSession', debateSessionSchema);

export default DebateSession;

