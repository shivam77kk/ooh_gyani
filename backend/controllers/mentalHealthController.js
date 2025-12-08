import { GoogleGenerativeAI } from '@google/generative-ai';
import MentalHealthLog from '../models/MentalHealthLog.js';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const analyzeMood = async (req, res) => {
    try {
        const { text, mood } = req.body;
        const userId = req.user._id;

        // AI Analysis
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const prompt = `Analyze the following user statement and mood context for a student.
    User Mood: ${mood}
    User Statement: "${text}"
    
    Provide:
    1. A stress level assessment (1-10).
    2. Emotional analysis keywords (max 5).
    3. Constructive, empathetic suggestions for a student (max 3).
    
    Format as JSON: { "stressLevel": number, "emotions": [], "suggestions": [] }`;

        const result = await model.generateContent(prompt);
        const response = result.response.text();

        let aiResponse;
        try {
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                aiResponse = JSON.parse(jsonMatch[0]);
            } else {
                throw new Error("No JSON found");
            }
        } catch (e) {
            aiResponse = { stressLevel: 5, emotions: ['neutral'], suggestions: ['Take a deep breath', 'Take a short break'] };
        }

        // Log to DB
        const log = new MentalHealthLog({
            user: userId,
            mood,
            stressLevel: aiResponse.stressLevel,
            notes: text,
            aiAnalysis: {
                suggestions: aiResponse.suggestions,
                detectedEmotions: aiResponse.emotions
            }
        });

        await log.save();

        res.json({
            success: true,
            data: log
        });

    } catch (error) {
        console.error('Mental Health Analysis Error:', error);
        // Return fallback
        res.json({
            success: true,
            data: {
                mood: req.body.mood || 'neutral',
                stressLevel: 5,
                notes: req.body.text,
                aiAnalysis: {
                    suggestions: ['Take a deep breath', 'Practice mindfulness', 'Talk to a friend'],
                    detectedEmotions: ['stressed (fallback)']
                }
            }
        });
    }
};
