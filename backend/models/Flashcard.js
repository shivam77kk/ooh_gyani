import mongoose from 'mongoose';

const flashcardSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  handwritingSubmission: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HandwritingSubmission',
    index: true
  },
  question: {
    type: String,
    required: true
  },
  answer: {
    type: String,
    required: true
  },
  sourceText: {
    type: String
  },
  masteryLevel: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  timesReviewed: {
    type: Number,
    default: 0
  },
  lastReviewed: {
    type: Date
  },
  nextReview: {
    type: Date
  }
}, {
  timestamps: true
});

flashcardSchema.index({ user: 1, nextReview: 1 });
flashcardSchema.index({ handwritingSubmission: 1 });

const Flashcard = mongoose.model('Flashcard', flashcardSchema);

export default Flashcard;

