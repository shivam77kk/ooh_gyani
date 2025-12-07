import express from 'express';
import { auth } from '../middleware/auth.js';
import * as newsController from '../controllers/newsController.js';

const router = express.Router();

// Get news
router.get('/', auth, newsController.getNews);

// Get top headlines
router.get('/top-headlines', auth, newsController.getTopHeadlines);

// Summarize article
router.post('/summarize', auth, newsController.summarizeArticle);

// Get news by category
router.get('/categories/:category', auth, newsController.getNewsByCategory);

export default router;

