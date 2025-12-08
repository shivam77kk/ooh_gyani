import express from 'express';
import { getTTSUrl } from '../controllers/ttsController.js';

const router = express.Router();

router.post('/speak', getTTSUrl);

export default router;
