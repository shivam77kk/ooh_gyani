import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Ask chatbot question
export const askChatbot = async (req, res) => {
  try {
    const { question, context } = req.body;

    let prompt = `You are an intelligent study assistant chatbot designed to help students with their academic questions. Please provide helpful, accurate, and educational responses.
User Profile: Student
User Question: ${question}`;

    if (context) {
      prompt += `\nAdditional Context: ${context}`;
    }

    prompt += `\n\nPlease provide a comprehensive yet concise answer that:
1. Directly addresses the question
2. Includes relevant explanations or examples where helpful
3. Uses clear, student-friendly language
4. Encourages learning and understanding
5. If applicable, suggests related topics for further study
Keep your response informative but not overwhelmingly long.`;

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const answer = response.text();

      res.json({
        success: true,
        question,
        answer,
        timestamp: new Date()
      });
    } catch (aiError) {
      console.error('Gemini AI Error:', aiError);
      const fallbackResponse = `I apologize, but I'm currently experiencing technical difficulties. Here are some general study tips that might help:
1. Break down complex topics into smaller, manageable parts
2. Use active recall by testing yourself on the material
3. Create connections between new information and what you already know
4. Practice regularly rather than cramming
5. Explain concepts to others or write them in your own words
Please try asking your question again in a few moments, or consider consulting your study materials, textbooks, or asking a teacher or tutor for specific help with: "${question}"`;

      res.json({
        success: true,
        question,
        answer: fallbackResponse,
        timestamp: new Date(),
        note: 'This is a fallback response due to temporary service issues.'
      });
    }
  } catch (error) {
    console.error('Chatbot ask error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error processing your question'
    });
  }
};

// Explain topic
export const explainTopic = async (req, res) => {
  try {
    const { topic, level = 'intermediate', subject } = req.body;

    let prompt = `You are an expert educational tutor. Please provide a comprehensive explanation of the following topic:
Topic: ${topic}
Academic Level: ${level}`;

    if (subject) {
      prompt += `\nSubject Area: ${subject}`;
    }

    prompt += `\n\nPlease structure your explanation to include:
1. A clear definition or introduction
2. Key concepts and principles
3. Real-world examples or applications
4. Common misconceptions (if any)
5. Study tips specific to this topic
6. Related topics for further exploration
Adjust the complexity and depth of your explanation to match the ${level} level. Use clear, engaging language that promotes understanding.`;

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const explanation = response.text();

      res.json({
        success: true,
        topic,
        level,
        subject,
        explanation,
        timestamp: new Date()
      });
    } catch (aiError) {
      console.error('Gemini AI Explain Error:', aiError);
      const fallbackResponse = `I apologize for the technical difficulty. Here's a general approach to understanding "${topic}":
1. **Start with the basics**: Look up the fundamental definition and core concepts
2. **Find examples**: Search for real-world applications or simple examples
3. **Break it down**: Divide complex aspects into smaller, manageable parts
4. **Practice actively**: Try to explain it in your own words or teach someone else
5. **Connect ideas**: Link this topic to related concepts you already understand
6. **Use multiple resources**: Consult textbooks, videos, and reputable online sources
For a detailed explanation of "${topic}", I recommend checking your course materials or consulting with your instructor.`;

      res.json({
        success: true,
        topic,
        level,
        subject,
        explanation: fallbackResponse,
        timestamp: new Date(),
        note: 'This is a fallback response due to temporary service issues.'
      });
    }
  } catch (error) {
    console.error('Chatbot explain error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error processing explanation request'
    });
  }
};

// Generate quiz
export const generateQuiz = async (req, res) => {
  try {
    const { topic, questionCount = 5, difficulty = 'medium' } = req.body;

    const prompt = `Create ${questionCount} ${difficulty} level quiz questions about "${topic}".
For each question, provide:
1. The question
2. 4 multiple choice options (A, B, C, D)
3. The correct answer
4. A brief explanation of why the answer is correct
Format your response as a JSON array with this structure:
[
  {
    "question": "Question text here?",
    "options": {
      "A": "Option A",
      "B": "Option B",
      "C": "Option C",
      "D": "Option D"
    },
    "correctAnswer": "A",
    "explanation": "Brief explanation here"
  }
]
Make sure questions test understanding, not just memorization.`;

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      let quizData = response.text();

      try {
        const jsonMatch = quizData.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const questions = JSON.parse(jsonMatch[0]);
          res.json({
            success: true,
            topic,
            difficulty,
            questionCount: questions.length,
            questions,
            timestamp: new Date()
          });
        } else {
          throw new Error('No valid JSON found in response');
        }
      } catch (parseError) {
        res.json({
          success: true,
          topic,
          difficulty,
          questionCount,
          rawResponse: quizData,
          timestamp: new Date(),
          note: 'Quiz generated but in text format. Please format manually.'
        });
      }
    } catch (aiError) {
      console.error('Gemini AI Quiz Error:', aiError);
      res.json({
        success: false,
        error: 'Unable to generate quiz at this time. Please try again later.',
        suggestion: `To study "${topic}", try creating your own questions or use flashcards to test your knowledge.`
      });
    }
  } catch (error) {
    console.error('Chatbot quiz error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error generating quiz'
    });
  }
};


