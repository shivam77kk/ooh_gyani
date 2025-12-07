import mongoose from 'mongoose';

const debateTurnSchema = new mongoose.Schema({
  session: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DebateSession',
    required: true,
    index: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  turnNumber: {
    type: Number,
    required: true
  },
  text: {
    type: String,
    required: true
  },
  aiFeedback: {
    score: { type: Number, min: 0, max: 100 },
    suggestions: [String],
    strengths: [String],
    weaknesses: [String]
  },
  processed: {
    type: Boolean,
    default: false
  },
  processedAt: {
    type: Date
  }
}, {
  timestamps: true
});

debateTurnSchema.index({ session: 1, turnNumber: 1 });
debateTurnSchema.index({ user: 1, createdAt: -1 });

const DebateTurn = mongoose.model('DebateTurn', debateTurnSchema);

export default DebateTurn;

