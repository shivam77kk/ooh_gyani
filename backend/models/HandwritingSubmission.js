import mongoose from 'mongoose';

const handwritingSubmissionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  imageUrl: {
    type: String,
    required: true
  },
  imagePath: {
    type: String,
    required: true
  },
  ocrText: {
    type: String,
    default: ''
  },
  summary: {
    type: String,
    default: ''
  },
  clarityScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  flashcards: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Flashcard'
  }],
  status: {
    type: String,
    enum: ['uploaded', 'processing', 'ocr_complete', 'summary_complete', 'flashcards_complete', 'ready', 'error'],
    default: 'uploaded'
  },
  processingSteps: {
    ocr: { completed: Boolean, completedAt: Date },
    summary: { completed: Boolean, completedAt: Date },
    flashcards: { completed: Boolean, completedAt: Date }
  },
  error: {
    message: String,
    step: String
  }
}, {
  timestamps: true
});

handwritingSubmissionSchema.index({ user: 1, createdAt: -1 });
handwritingSubmissionSchema.index({ status: 1 });

const HandwritingSubmission = mongoose.model('HandwritingSubmission', handwritingSubmissionSchema);

export default HandwritingSubmission;

