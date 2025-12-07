import mongoose from 'mongoose';

const emotionEventSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  emotions: {
    focus: { type: Number, min: 0, max: 1, default: 0 },
    frustration: { type: Number, min: 0, max: 1, default: 0 },
    boredom: { type: Number, min: 0, max: 1, default: 0 },
    motivation: { type: Number, min: 0, max: 1, default: 0 },
    confidence: { type: Number, min: 0, max: 1, default: 0 }
  },
  frameData: {
    base64: String,
    processed: Boolean
  },
  recommendation: {
    type: String,
    enum: ['continue', 'take_break', 'encouragement', 'reduce_difficulty', 'increase_difficulty'],
    default: 'continue'
  },
  metadata: {
    sessionId: String,
    activityType: String
  }
}, {
  timestamps: true
});

emotionEventSchema.index({ user: 1, timestamp: -1 });
emotionEventSchema.index({ user: 1, 'metadata.sessionId': 1 });

const EmotionEvent = mongoose.model('EmotionEvent', emotionEventSchema);

export default EmotionEvent;

