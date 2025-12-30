import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { join } from 'path';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Import API routes
import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profile.js';
import notesRoutes from './routes/notes.js';
import userRoutes from './routes/user.js';
import debateRoutes from './routes/debate.js';
import chatbotRoutes from './routes/chatbot.js';
import newsRoutes from './routes/news.js';
import quizRoutes from './routes/quiz.js';
import streakRoutes from './routes/streak.js';
import studyplanRoutes from './routes/studyplan.js';
import summarizerRoutes from './routes/summarizer.js';
import gamificationRoutes from './routes/gamification.js';
import mentalHealthRoutes from './routes/mentalHealth.js';
import ttsRoutes from './routes/tts.js';

const app = express();

// Middleware
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    'http://localhost:3001'
  ],
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Static files
app.use('/uploads', express.static(join(__dirname, 'uploads')));

// Database connection
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    const dbName = conn.connection.db.databaseName;
    console.log(`✅ MongoDB Connected`);
    console.log(`📦 Database: ${dbName}`);

    if (dbName !== 'education') {
      console.warn(`⚠️  Warning: Expected database 'education' but connected to '${dbName}'`);
    } else {
      console.log(`✅ Using 'education' database`);
    }
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

connectDB();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/user', userRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/debates', debateRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/streak', streakRoutes);
app.use('/api/studyplan', studyplanRoutes);
app.use('/api/summarizer', summarizerRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/mental-health', mentalHealthRoutes);
app.use('/api/tts', ttsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found', path: req.path });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(err.status || 500).json({
    error: 'Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong!'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
