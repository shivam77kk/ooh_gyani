import multer from 'multer';
import { GoogleGenerativeAI } from '@google/generative-ai';
import Note from '../models/Note.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, '../uploads/pdfs');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const uploadMiddleware = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024
  },
  fileFilter: function (req, file, cb) {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

// Summarize text
export const summarizeText = async (req, res) => {
  try {
    const { text, title = 'Text Summary', summaryType = 'general' } = req.body;

    if (!text || text.trim().length < 100) {
      return res.status(400).json({
        success: false,
        message: 'Text must be at least 100 characters long'
      });
    }

    const maxLength = 50000;
    const processText = text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
    const prompt = getSummarizationPrompt(processText, summaryType);

    const result = await model.generateContent(prompt);
    const summary = result.response.text();
    const keyPoints = extractKeyPoints(summary);

    res.json({
      success: true,
      data: {
        originalText: text.substring(0, 500) + (text.length > 500 ? '...' : ''),
        summary: summary.trim(),
        keyPoints,
        wordCount: {
          original: text.split(' ').length,
          summary: summary.trim().split(' ').length
        },
        compressionRatio: Math.round((summary.trim().split(' ').length / text.split(' ').length) * 100),
        title,
        summaryType,
        createdAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Text summarization error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to summarize text',
      error: error.message
    });
  }
};

// Summarize PDF
export const summarizePDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a PDF file'
      });
    }

    const { summaryType = 'general', title } = req.body;
    const filePath = req.file.path;

    try {
      const pdfBuffer = fs.readFileSync(filePath);
      const pdfData = await pdfParse(pdfBuffer);
      const extractedText = pdfData.text;

      if (!extractedText || extractedText.trim().length < 100) {
        throw new Error('Could not extract sufficient text from PDF. The PDF might be image-based or empty.');
      }

      const maxLength = 50000;
      const processText = extractedText.length > maxLength ?
        extractedText.substring(0, maxLength) + '...' : extractedText;
      const prompt = getSummarizationPrompt(processText, summaryType);

      const result = await model.generateContent(prompt);
      const summary = result.response.text();
      const keyPoints = extractKeyPoints(summary);

      res.json({
        success: true,
        data: {
          fileName: req.file.originalname,
          fileSize: req.file.size,
          pages: pdfData.numpages,
          originalText: extractedText.substring(0, 500) + (extractedText.length > 500 ? '...' : ''),
          summary: summary.trim(),
          keyPoints,
          wordCount: {
            original: extractedText.split(' ').length,
            summary: summary.trim().split(' ').length
          },
          compressionRatio: Math.round((summary.trim().split(' ').length / extractedText.split(' ').length) * 100),
          title: title || req.file.originalname.replace('.pdf', ''),
          summaryType,
          createdAt: new Date().toISOString()
        }
      });
    } finally {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  } catch (error) {
    console.error('PDF summarization error:', error);
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({
      success: false,
      message: 'Failed to process PDF',
      error: error.message
    });
  }
};

// Save summary as note
export const saveSummaryAsNote = async (req, res) => {
  try {
    const {
      title,
      summary,
      keyPoints,
      originalSource,
      subject = 'AI Summary',
      tags = ['ai-summary']
    } = req.body;

    if (!title || !summary) {
      return res.status(400).json({
        success: false,
        message: 'Title and summary are required'
      });
    }

    let noteContent = `**AI-Generated Summary**\n\n${summary}\n\n`;

    if (keyPoints && keyPoints.length > 0) {
      noteContent += `**Key Points:**\n${keyPoints.map(point => `• ${point}`).join('\n')}\n\n`;
    }

    if (originalSource) {
      noteContent += `**Source:** ${originalSource}\n`;
    }

    noteContent += `\n*Generated on ${new Date().toLocaleDateString()}*`;

    const note = new Note({
      title,
      content: noteContent,
      subject,
      tags: [...tags, 'ai-generated'],
      user: req.user._id,
      priority: 'medium'
    });

    await note.save();

    res.json({
      success: true,
      message: 'Summary saved as note successfully',
      data: {
        noteId: note._id,
        title: note.title,
        subject: note.subject,
        tags: note.tags
      }
    });
  } catch (error) {
    console.error('Save note error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save summary as note',
      error: error.message
    });
  }
};

// Get summarization history
export const getHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const notes = await Note.find({
      user: req.user._id,
      tags: 'ai-summary'
    })
      .select('title subject createdAt tags')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const totalNotes = await Note.countDocuments({
      user: req.user._id,
      tags: 'ai-summary'
    });

    res.json({
      success: true,
      data: {
        summaries: notes,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalNotes / limit),
          totalSummaries: totalNotes,
          hasNext: page * limit < totalNotes,
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get summarization history',
      error: error.message
    });
  }
};

// Get templates
export const getTemplates = async (req, res) => {
  try {
    const templates = [
      {
        id: 'general',
        name: 'General Summary',
        description: 'Balanced summary covering all main topics',
        icon: '📄',
        useCase: 'Articles, reports, general documents'
      },
      {
        id: 'academic',
        name: 'Academic Summary',
        description: 'Focus on theories, methodologies, and findings',
        icon: '🎓',
        useCase: 'Research papers, textbooks, academic articles'
      },
      {
        id: 'bullet_points',
        name: 'Bullet Points',
        description: 'Structured summary with clear bullet points',
        icon: '📋',
        useCase: 'Meeting notes, lists, structured content'
      },
      {
        id: 'brief',
        name: 'Brief Summary',
        description: 'Concise overview in 2-3 paragraphs',
        icon: '⚡',
        useCase: 'Quick overviews, time-sensitive reading'
      },
      {
        id: 'detailed',
        name: 'Detailed Analysis',
        description: 'In-depth summary with thorough explanation',
        icon: '🔍',
        useCase: 'Complex documents, detailed study material'
      },
      {
        id: 'study_notes',
        name: 'Study Notes',
        description: 'Formatted for studying with headings and highlights',
        icon: '📚',
        useCase: 'Exam preparation, study sessions'
      }
    ];

    res.json({
      success: true,
      data: {
        templates,
        tips: [
          'For best results, ensure your text is at least 100 characters long',
          'Academic summaries work best with research papers and textbooks',
          'Use brief summaries for quick understanding of lengthy documents',
          'Study notes format is ideal for exam preparation materials'
        ]
      }
    });
  } catch (error) {
    console.error('Get templates error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get templates',
      error: error.message
    });
  }
};

// Helper functions
function getSummarizationPrompt(text, summaryType) {
  const basePrompt = `Please analyze and summarize the following text. Focus on extracting the most important information while maintaining clarity and accuracy.`;

  const typeSpecificInstructions = {
    general: 'Provide a comprehensive summary that covers all main topics and key points.',
    academic: 'Focus on academic concepts, theories, methodologies, and findings. Structure the summary for educational purposes.',
    bullet_points: 'Create a structured summary using bullet points for main ideas and sub-points for details.',
    brief: 'Provide a concise summary in 2-3 paragraphs covering only the most essential information.',
    detailed: 'Create an in-depth summary that thoroughly explains all concepts, maintaining most of the original detail.',
    study_notes: 'Format as study notes with clear headings, key concepts highlighted, and important facts emphasized.'
  };

  const instruction = typeSpecificInstructions[summaryType] || typeSpecificInstructions.general;

  return `${basePrompt} ${instruction}
Text to summarize:
${text}
Please provide:
1. A clear, well-structured summary
2. Preserve important technical terms and concepts
3. Maintain logical flow and organization
4. If applicable, highlight key definitions or formulas
Summary:`;
}

function extractKeyPoints(summary) {
  try {
    const lines = summary.split('\n');
    const keyPoints = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.match(/^[\-\*\•]\s+/) ||
        trimmed.match(/^\d+\.\s+/) ||
        trimmed.match(/^key|^important|^main|^primary/i)) {
        const cleaned = trimmed
          .replace(/^[\-\*\•]\s+/, '')
          .replace(/^\d+\.\s+/, '')
          .trim();
        if (cleaned.length > 10 && cleaned.length < 200) {
          keyPoints.push(cleaned);
        }
      }
    }

    if (keyPoints.length === 0) {
      const sentences = summary.split(/[.!?]+/);
      for (const sentence of sentences.slice(0, 5)) {
        const trimmed = sentence.trim();
        if (trimmed.length > 20 && trimmed.length < 150) {
          keyPoints.push(trimmed);
        }
      }
    }

    return keyPoints.slice(0, 8);
  } catch (error) {
    console.error('Error extracting key points:', error);
    return [];
  }
}

// Export upload middleware
export const upload = uploadMiddleware;

