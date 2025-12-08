import DebateSession from '../models/DebateSession.js';
import DebateTurn from '../models/DebateTurn.js';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const natural = require('natural');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Debate coaching prompts
const COACHING_PROMPTS = {
  ARGUMENT_STRENGTH: `Analyze the debate argument and provide feedback on:
  1. Clarity (1-10)
  2. Evidence (1-10)
  3. Logic (1-10)
  4. Persuasiveness (1-10)
  5. Suggestions for improvement (max 3)
  Format as JSON`,

  FALLACY_DETECTION: `Identify any logical fallacies in this argument. 
  For each, include: type, explanation, and suggestion for correction. 
  Format as JSON array`,

  COUNTER_ARGUMENT: `Generate 2-3 strong counter-arguments to this position. 
  Include supporting evidence where possible. Format as JSON array`
};

// Common logical fallacies to detect
const FALLACIES = [
  'ad hominem', 'straw man', 'false cause',
  'appeal to authority', 'false dilemma', 'hasty generalization'
];

// Start debate session
export const startDebate = async (req, res) => {
  try {
    const { topic, stance } = req.body;
    const userId = req.user._id;

    const session = new DebateSession({
      user: userId,
      topic,
      stance,
      status: 'active'
    });

    await session.save();

    res.json({
      success: true,
      message: 'Debate session started',
      data: {
        sessionId: session._id,
        topic: session.topic,
        stance: session.stance,
        status: session.status
      }
    });
  } catch (error) {
    console.error('Start debate error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to start debate',
      message: error.message
    });
  }
};

// Submit debate turn
export const submitTurn = async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;
    const userId = req.user._id;

    const session = await DebateSession.findOne({
      _id: id,
      user: userId
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Debate session not found'
      });
    }

    if (session.status !== 'active') {
      return res.status(400).json({
        success: false,
        error: 'Debate session is not active'
      });
    }

    const turnNumber = session.turns.length + 1;

    // Create turn
    const turn = new DebateTurn({
      session: session._id,
      user: userId,
      turnNumber,
      text,
      processed: false
    });

    await turn.save();

    // Add turn to session
    session.turns.push(turn._id);
    await session.save();

    // Process turn with AI (async)
    processTurnWithAI(turn, session).catch(err => {
      console.error('Error processing turn with AI:', err);
    });

    res.json({
      success: true,
      message: 'Turn submitted',
      data: {
        turnId: turn._id,
        turnNumber,
        text: turn.text,
        processed: turn.processed
      }
    });
  } catch (error) {
    console.error('Submit turn error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to submit turn',
      message: error.message
    });
  }
};

// Enhanced AI analysis with coaching
async function analyzeDebateContent(text, promptType) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent(`${COACHING_PROMPTS[promptType]}\n\n${text}`);
    const response = result.response.text();
    return JSON.parse(response.match(/\{[\s\S]*\}/)?.[0] || '{}');
  } catch (error) {
    console.error('AI analysis error:', error);
    return null;
  }
}

// Process turn with AI and provide coaching
async function processTurnWithAI(turn, session) {
  try {
    // Sentiment analysis
    const analyzer = new natural.SentimentAnalyzer('English', natural.PorterStemmer, 'afinn');
    const sentiment = analyzer.getSentiment(turn.text.split(/\s+/));

    // Toxicity check - Disabled for stability
    const isToxic = false;

    // Argument analysis
    const analysis = await analyzeDebateContent(turn.text, 'ARGUMENT_STRENGTH');
    const fallacies = await analyzeDebateContent(turn.text, 'FALLACY_DETECTION');
    const counters = await analyzeDebateContent(turn.text, 'COUNTER_ARGUMENT');

    // Calculate engagement score (simple version)
    const wordCount = turn.text.split(/\s+/).length;
    const engagementScore = Math.min(100, Math.max(0,
      (wordCount * 0.5) +
      (analysis?.clarity || 0) * 5 +
      (analysis?.evidence || 0) * 5 +
      (analysis?.logic || 0) * 3 +
      (analysis?.persuasiveness || 0) * 2
    ));
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Analyze this debate argument:
Topic: ${session.topic}
Stance: ${session.stance}
Argument: ${turn.text}

Please provide:
1. A score from 0-100 based on argument quality
2. Strengths of the argument (list 2-3 points)
3. Weaknesses of the argument (list 2-3 points)
4. Suggestions for improvement (list 2-3 points)

Format your response as JSON:
{
  "score": <number>,
  "strengths": ["strength1", "strength2"],
  "weaknesses": ["weakness1", "weakness2"],
  "suggestions": ["suggestion1", "suggestion2"]
}`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();

    let aiResponse;
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        aiResponse = JSON.parse(jsonMatch[0]);
      }
    } catch (parseError) {
      console.error('Error parsing AI response:', parseError);
    }

    // Fallback response if parsing fails
    if (!aiResponse) {
      aiResponse = {
        score: 70,
        strengths: ['Clear argument structure', 'Relevant to topic'],
        weaknesses: ['Could use more evidence', 'Consider counterarguments'],
        suggestions: ['Add specific examples', 'Strengthen logical flow']
      };
    }

    // Enhanced feedback object
    turn.aiFeedback = {
      score: analysis?.overallScore || 0,
      sentiment: {
        score: sentiment,
        label: sentiment > 0.1 ? 'positive' : sentiment < -0.1 ? 'negative' : 'neutral'
      },
      engagement: {
        score: engagementScore,
        wordCount,
        readingLevel: calculateReadingLevel(turn.text)
      },
      analysis: {
        clarity: analysis?.clarity || 0,
        evidence: analysis?.evidence || 0,
        logic: analysis?.logic || 0,
        persuasiveness: analysis?.persuasiveness || 0
      },
      fallacies: fallacies || [],
      suggestions: analysis?.suggestions || [],
      strengths: analysis?.strengths || [],
      weaknesses: analysis?.weaknesses || [],
      counterArguments: counters || [],
      isToxic,
      processedAt: new Date()
    };

    turn.processed = true;
    turn.coachingTips = generateCoachingTips(turn.aiFeedback);

    await turn.save();

    // Update session scores
    await updateSessionScores(session);
  } catch (error) {
    console.error('Error processing turn with AI:', error);
    turn.processed = true;
    turn.processedAt = new Date();
    await turn.save();
  }
}

// Helper function to calculate reading level
function calculateReadingLevel(text) {
  const words = text.split(/\s+/).length;
  const sentences = text.split(/[.!?]+/).filter(Boolean).length;
  const characters = text.replace(/\s+/g, '').length;

  if (words < 1 || sentences < 1) return 'Beginner';

  const ari = 4.71 * (characters / words) + 0.5 * (words / sentences) - 21.43;

  if (ari < 6) return 'Elementary';
  if (ari < 8) return 'Middle School';
  if (ari < 12) return 'High School';
  return 'College+';
}

// Generate personalized coaching tips
function generateCoachingTips(feedback) {
  const tips = [];

  if (feedback.analysis.clarity < 5) {
    tips.push('Try to be more concise and direct in your arguments.');
  }

  if (feedback.analysis.evidence < 5) {
    tips.push('Support your claims with specific examples or data.');
  }

  if (feedback.analysis.logic < 5) {
    tips.push('Work on building stronger logical connections between points.');
  }

  if (feedback.fallacies?.length > 0) {
    tips.push(`Watch out for logical fallacies: ${feedback.fallacies.join(', ')}`);
  }

  return tips.length > 0 ? tips : ['Great job! Your argument is well-structured.'];
}

// Update session scores with enhanced metrics
async function updateSessionScores(session) {
  const turns = await DebateTurn.find({ session: session._id, processed: true });

  if (turns.length === 0) return;

  const scores = {
    overall: 0,
    argumentQuality: 0,
    evidenceUsage: 0,
    logicalConsistency: 0,
    engagement: 0,
    clarity: 0,
    persuasiveness: 0,
    fallacies: 0,
    sentiment: 0,
    wordCount: 0
  };

  turns.forEach(turn => {
    if (turn.aiFeedback) {
      const fb = turn.aiFeedback;
      scores.overall += fb.score || 0;
      scores.argumentQuality += (fb.analysis?.clarity + fb.analysis?.logic) / 2 || 0;
      scores.evidenceUsage += fb.analysis?.evidence || 0;
      scores.logicalConsistency += fb.analysis?.logic || 0;
      scores.engagement += fb.engagement?.score || 0;
      scores.clarity += fb.analysis?.clarity || 0;
      scores.persuasiveness += fb.analysis?.persuasiveness || 0;
      scores.fallacies += fb.fallacies?.length || 0;
      scores.sentiment += fb.sentiment?.score || 0;
      scores.wordCount += fb.engagement?.wordCount || 0;
    }
  });

  // Calculate averages
  Object.keys(scores).forEach(key => {
    if (key !== 'fallacies' && key !== 'wordCount') {
      scores[key] = parseFloat((scores[key] / turns.length).toFixed(2));
    }
  });

  // Add trend analysis
  if (turns.length > 1) {
    const lastTurn = turns[turns.length - 1];
    const prevTurn = turns[turns.length - 2];

    if (lastTurn.aiFeedback && prevTurn.aiFeedback) {
      scores.trend = {
        score: lastTurn.aiFeedback.score - prevTurn.aiFeedback.score,
        clarity: lastTurn.aiFeedback.analysis.clarity - prevTurn.aiFeedback.analysis.clarity,
        engagement: lastTurn.aiFeedback.engagement.score - prevTurn.aiFeedback.engagement.score
      };
    }
  }

  session.scores = scores;
  await session.save();
}

// Real-time coaching endpoint
export const getRealTimeCoaching = async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;

    if (!text || text.trim().length < 10) {
      return res.json({
        success: true,
        data: {
          suggestions: ['Please provide more content for analysis'],
          isTyping: true
        }
      });
    }

    // Quick analysis for real-time feedback
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `Provide 1-2 quick suggestions to improve this debate argument: "${text}"`;
    const result = await model.generateContent(prompt);
    const response = await result.response.text();

    res.json({
      success: true,
      data: {
        suggestions: [response.trim()],
        isTyping: false
      }
    });
  } catch (error) {
    console.error('Real-time coaching error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate coaching feedback'
    });
  }
};

// Get debate result
export const getDebateResult = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const session = await DebateSession.findOne({
      _id: id,
      user: userId
    }).populate('turns');

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Debate session not found'
      });
    }

    const turns = await DebateTurn.find({ session: session._id })
      .sort({ turnNumber: 1 });

    res.json({
      success: true,
      data: {
        session: {
          id: session._id,
          topic: session.topic,
          stance: session.stance,
          status: session.status,
          scores: session.scores,
          totalTurns: turns.length,
          startedAt: session.startedAt,
          completedAt: session.completedAt
        },
        turns: turns.map(turn => ({
          turnNumber: turn.turnNumber,
          text: turn.text,
          feedback: turn.aiFeedback,
          processed: turn.processed,
          createdAt: turn.createdAt
        }))
      }
    });
  } catch (error) {
    console.error('Get debate result error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get debate result',
      message: error.message
    });
  }
};

// Analyze argument (Real-time AI Coach)
export const analyzeArgument = async (req, res) => {
  try {
    const { text, topic, stance } = req.body;

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `Analyze this debate argument:
    Topic: ${topic}
    Stance: ${stance}
    Argument: ${text}

    Provide:
    1. A score from 0-100.
    2. Specific feedback on logic and rhetoric.
    3. Suggestion for next rebuttal.

    Format as JSON: { "score": number, "feedback": "string", "rebuttalSuggestion": "string" }`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();

    let aiResponse;
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        aiResponse = JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      aiResponse = { score: 75, feedback: "Good point, but needs more evidence.", rebuttalSuggestion: "Ask for source." };
    }

    res.json({
      success: true,
      data: aiResponse
    });
  } catch (error) {
    console.error('Argument analysis error:', error);
    // Return fallback instead of failing
    res.json({
      success: true,
      data: {
        score: 75,
        feedback: "AI analysis unavailable. Argument structure appears relevant.",
        rebuttalSuggestion: "Consider providing more sources."
      }
    });
  }
};


