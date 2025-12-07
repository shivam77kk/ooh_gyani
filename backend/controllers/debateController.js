import DebateSession from '../models/DebateSession.js';
import DebateTurn from '../models/DebateTurn.js';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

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

// Process turn with AI
async function processTurnWithAI(turn, session) {
  try {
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

    turn.aiFeedback = {
      score: aiResponse.score || 0,
      suggestions: aiResponse.suggestions || [],
      strengths: aiResponse.strengths || [],
      weaknesses: aiResponse.weaknesses || []
    };
    turn.processed = true;
    turn.processedAt = new Date();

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

// Update session scores
async function updateSessionScores(session) {
  const turns = await DebateTurn.find({ session: session._id, processed: true });

  if (turns.length === 0) return;

  const scores = {
    overall: 0,
    argumentQuality: 0,
    evidenceUsage: 0,
    logicalConsistency: 0
  };

  turns.forEach(turn => {
    if (turn.aiFeedback && turn.aiFeedback.score) {
      scores.overall += turn.aiFeedback.score;
    }
  });

  scores.overall = Math.round(scores.overall / turns.length);

  session.scores = scores;
  await session.save();
}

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

