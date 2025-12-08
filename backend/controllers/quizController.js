import { GoogleGenerativeAI } from '@google/generative-ai';
import User from '../models/User.js';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

// Global variables for quiz sessions and leaderboard
const quizSessions = new Map();
let leaderboard = [];

// Generate quiz session
export const generateQuiz = async (req, res) => {
  try {
    const { subject, difficulty = 'medium', numQuestions = 5, type = 'multiple-choice', contextMaterial } = req.body;

    if (!subject && !contextMaterial) {
      return res.status(400).json({
        success: false,
        message: 'Subject or context material is required to generate quiz questions'
      });
    }

    const difficultyLevels = {
      easy: 'basic and introductory level',
      medium: 'intermediate level',
      hard: 'advanced and challenging level'
    };

    let promptContext = `about ${subject}`;
    if (contextMaterial) {
      promptContext = `based on the following material: "${contextMaterial.substring(0, 1000)}..."`;
    }

    const prompt = `Generate ${numQuestions} ${type} questions ${promptContext} at ${difficultyLevels[difficulty] || 'intermediate level'}.
For each question, provide:
1. The question text
2. Four answer options (A, B, C, D)
3. The correct answer (letter only)
4. A brief explanation (1-2 sentences)
Format your response as valid JSON with this structure:
{
  "questions": [
    {
      "id": 1,
      "question": "Question text here",
      "options": {
        "A": "Option A text",
        "B": "Option B text",
        "C": "Option C text",
        "D": "Option D text"
      },
      "correctAnswer": "A",
      "explanation": "Explanation of why this is correct"
    }
  ]
}
Make sure the questions are educational, accurate, and appropriate for the specified difficulty level.`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();
    const jsonMatch = response.match(/\{[\s\S]*\}/);

    if (!jsonMatch) {
      throw new Error('Invalid AI response format');
    }

    const quizData = JSON.parse(jsonMatch[0]);

    if (!quizData.questions || !Array.isArray(quizData.questions)) {
      throw new Error('Invalid quiz data structure');
    }

    const sessionId = `${req.user._id}_${Date.now()}`;
    quizSessions.set(sessionId, {
      userId: req.user._id,
      subject,
      difficulty,
      questions: quizData.questions,
      startTime: new Date(),
      completed: false,
      score: 0,
      answers: []
    });

    res.json({
      success: true,
      data: {
        sessionId,
        subject,
        difficulty,
        totalQuestions: quizData.questions.length,
        questions: quizData.questions.map(q => ({
          id: q.id,
          question: q.question,
          options: q.options
        }))
      }
    });
  } catch (error) {
    console.error('Quiz generation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate quiz questions',
      error: error.message
    });
  }
};

// Submit answer
export const submitAnswer = async (req, res) => {
  try {
    const { sessionId, questionId, selectedAnswer } = req.body;

    if (!sessionId || !questionId || !selectedAnswer) {
      return res.status(400).json({
        success: false,
        message: 'Session ID, question ID, and selected answer are required'
      });
    }

    const session = quizSessions.get(sessionId);
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Quiz session not found'
      });
    }

    if (session.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to quiz session'
      });
    }

    const question = session.questions.find(q => q.id === questionId);
    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found'
      });
    }

    const existingAnswer = session.answers.find(a => a.questionId === questionId);
    if (existingAnswer) {
      return res.status(400).json({
        success: false,
        message: 'Question already answered'
      });
    }

    const isCorrect = selectedAnswer === question.correctAnswer;
    session.answers.push({
      questionId,
      selectedAnswer,
      correctAnswer: question.correctAnswer,
      isCorrect,
      timestamp: new Date()
    });

    if (isCorrect) {
      session.score += 1;
    }

    res.json({
      success: true,
      data: {
        isCorrect,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation,
        currentScore: session.score,
        totalAnswered: session.answers.length,
        totalQuestions: session.questions.length
      }
    });
  } catch (error) {
    console.error('Submit answer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit answer',
      error: error.message
    });
  }
};

// Complete quiz
export const completeQuiz = async (req, res) => {
  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: 'Session ID is required'
      });
    }

    const session = quizSessions.get(sessionId);
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Quiz session not found'
      });
    }

    if (session.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to quiz session'
      });
    }

    if (session.completed) {
      return res.status(400).json({
        success: false,
        message: 'Quiz already completed'
      });
    }

    session.completed = true;
    session.completedAt = new Date();
    session.timeTaken = Math.floor((session.completedAt - session.startTime) / 1000);
    const percentage = Math.round((session.score / session.questions.length) * 100);

    const user = await User.findById(req.user._id);
    const leaderboardEntry = {
      userId: req.user._id,
      username: user.name,
      subject: session.subject,
      difficulty: session.difficulty,
      score: session.score,
      totalQuestions: session.questions.length,
      percentage,
      timeTaken: session.timeTaken,
      completedAt: session.completedAt
    };

    leaderboard.push(leaderboardEntry);
    leaderboard.sort((a, b) => {
      if (b.percentage !== a.percentage) return b.percentage - a.percentage;
      return a.timeTaken - b.timeTaken;
    });
    leaderboard = leaderboard.slice(0, 100);

    // Clean up old sessions
    const userSessions = Array.from(quizSessions.entries())
      .filter(([_, s]) => s.userId.toString() === req.user._id.toString())
      .sort(([_, a], [__, b]) => b.startTime - a.startTime);

    if (userSessions.length > 50) {
      userSessions.slice(50).forEach(([id]) => quizSessions.delete(id));
    }

    res.json({
      success: true,
      data: {
        score: session.score,
        totalQuestions: session.questions.length,
        percentage,
        timeTaken: session.timeTaken,
        answers: session.answers,
        rank: leaderboard.findIndex(entry =>
          entry.userId.toString() === req.user._id.toString() &&
          entry.completedAt === session.completedAt
        ) + 1
      }
    });
  } catch (error) {
    console.error('Complete quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to complete quiz',
      error: error.message
    });
  }
};

// Get leaderboard
export const getLeaderboard = async (req, res) => {
  try {
    const { subject, difficulty, limit = 20 } = req.query;

    let filteredLeaderboard = leaderboard;

    if (subject) {
      filteredLeaderboard = filteredLeaderboard.filter(entry =>
        entry.subject.toLowerCase().includes(subject.toLowerCase())
      );
    }

    if (difficulty) {
      filteredLeaderboard = filteredLeaderboard.filter(entry =>
        entry.difficulty === difficulty
      );
    }

    const limitedLeaderboard = filteredLeaderboard.slice(0, parseInt(limit));

    res.json({
      success: true,
      data: {
        leaderboard: limitedLeaderboard,
        userRank: filteredLeaderboard.findIndex(entry => entry.userId.toString() === req.user._id.toString()) + 1
      }
    });
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leaderboard',
      error: error.message
    });
  }
};

// Get quiz history
export const getQuizHistory = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const userSessions = Array.from(quizSessions.values())
      .filter(session => session.userId.toString() === req.user._id.toString() && session.completed)
      .sort((a, b) => b.completedAt - a.completedAt)
      .slice(0, parseInt(limit));

    const history = userSessions.map(session => ({
      sessionId: Array.from(quizSessions.entries()).find(([_, s]) => s === session)[0],
      subject: session.subject,
      difficulty: session.difficulty,
      score: session.score,
      totalQuestions: session.questions.length,
      percentage: Math.round((session.score / session.questions.length) * 100),
      timeTaken: session.timeTaken,
      completedAt: session.completedAt
    }));

    res.json({
      success: true,
      data: {
        history,
        totalQuizzes: history.length
      }
    });
  } catch (error) {
    console.error('Quiz history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch quiz history',
      error: error.message
    });
  }
};

// Get quiz stats
export const getQuizStats = async (req, res) => {
  try {
    const userSessions = Array.from(quizSessions.values())
      .filter(session => session.userId.toString() === req.user._id.toString() && session.completed);

    if (userSessions.length === 0) {
      return res.json({
        success: true,
        data: {
          totalQuizzes: 0,
          averageScore: 0,
          bestScore: 0,
          totalTimeSpent: 0,
          subjectStats: [],
          difficultyStats: []
        }
      });
    }

    const totalQuizzes = userSessions.length;
    const totalCorrect = userSessions.reduce((sum, s) => sum + s.score, 0);
    const totalQuestions = userSessions.reduce((sum, s) => sum + s.questions.length, 0);
    const averageScore = Math.round((totalCorrect / totalQuestions) * 100);
    const bestScore = Math.max(...userSessions.map(s => Math.round((s.score / s.questions.length) * 100)));
    const totalTimeSpent = userSessions.reduce((sum, s) => sum + s.timeTaken, 0);

    const subjectMap = {};
    userSessions.forEach(session => {
      if (!subjectMap[session.subject]) {
        subjectMap[session.subject] = { quizzes: 0, totalScore: 0, totalQuestions: 0 };
      }
      subjectMap[session.subject].quizzes += 1;
      subjectMap[session.subject].totalScore += session.score;
      subjectMap[session.subject].totalQuestions += session.questions.length;
    });

    const subjectStats = Object.entries(subjectMap).map(([subject, stats]) => ({
      subject,
      quizzes: stats.quizzes,
      averageScore: Math.round((stats.totalScore / stats.totalQuestions) * 100)
    }));

    const difficultyMap = {};
    userSessions.forEach(session => {
      if (!difficultyMap[session.difficulty]) {
        difficultyMap[session.difficulty] = { quizzes: 0, totalScore: 0, totalQuestions: 0 };
      }
      difficultyMap[session.difficulty].quizzes += 1;
      difficultyMap[session.difficulty].totalScore += session.score;
      difficultyMap[session.difficulty].totalQuestions += session.questions.length;
    });

    const difficultyStats = Object.entries(difficultyMap).map(([difficulty, stats]) => ({
      difficulty,
      quizzes: stats.quizzes,
      averageScore: Math.round((stats.totalScore / stats.totalQuestions) * 100)
    }));

    res.json({
      success: true,
      data: {
        totalQuizzes,
        averageScore,
        bestScore,
        totalTimeSpent,
        subjectStats,
        difficultyStats
      }
    });
  } catch (error) {
    console.error('Quiz stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch quiz statistics',
      error: error.message
    });
  }
};

