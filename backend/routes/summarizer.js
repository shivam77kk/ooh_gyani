import express from 'express';
import { auth } from '../middleware/auth.js';
import * as summarizerController from '../controllers/summarizerController.js';

const router = express.Router();

// Base route - return available endpoints
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Summarizer API',
    endpoints: {
      summarizeText: 'POST /api/summarizer/text',
      summarizePDF: 'POST /api/summarizer/pdf',
      saveAsNote: 'POST /api/summarizer/save-note',
      history: 'GET /api/summarizer/history',
      templates: 'GET /api/summarizer/templates'
    }
  });
});

// Summarize text
router.post('/text', auth, summarizerController.summarizeText);

// Summarize PDF
router.post('/pdf', auth, summarizerController.upload.single('pdf'), summarizerController.summarizePDF);

// Save summary as note
router.post('/save-note', auth, summarizerController.saveSummaryAsNote);

// Get summarization history
router.get('/history', auth, summarizerController.getHistory);

// Get templates
router.get('/templates', auth, summarizerController.getTemplates);

export default router;

