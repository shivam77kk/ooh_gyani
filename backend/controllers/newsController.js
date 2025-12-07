import axios from 'axios';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

const EDUCATION_KEYWORDS = [
  'education', 'exam', 'university', 'college', 'student', 'study', 'learning',
  'academic', 'school', 'graduation', 'degree', 'scholarship', 'course',
  'tutorial', 'research', 'teacher', 'professor', 'curriculum', 'online learning',
  'e-learning', 'MOOC', 'certification', 'training', 'skill development',
  'educational technology', 'EdTech', 'classroom', 'assessment', 'quiz',
  'test', 'SAT', 'GRE', 'GMAT', 'TOEFL', 'IELTS', 'entrance exam'
];

// Get news
export const getNews = async (req, res) => {
  try {
    const {
      category = 'education',
      country = 'us',
      page = 1,
      pageSize = 10,
      sortBy = 'publishedAt'
    } = req.query;

    const searchQuery = EDUCATION_KEYWORDS.slice(0, 5).join(' OR ');

    const newsResponse = await axios.get('https://newsapi.org/v2/everything', {
      params: {
        q: searchQuery,
        language: 'en',
        sortBy,
        page,
        pageSize: Math.min(pageSize, 20),
        apiKey: process.env.NEWS_API_KEY
      },
      timeout: 10000
    });

    if (newsResponse.data.status !== 'ok') {
      return res.status(400).json({
        success: false,
        message: 'Failed to fetch news from NewsAPI'
      });
    }

    const articles = newsResponse.data.articles.filter(article =>
      article.title &&
      article.description &&
      article.url &&
      article.urlToImage
    );

    res.json({
      success: true,
      data: {
        articles,
        totalResults: newsResponse.data.totalResults,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    });
  } catch (error) {
    console.error('News API error:', error.response?.data || error.message);
    if (error.response?.status === 429) {
      return res.status(429).json({
        success: false,
        message: 'Rate limit exceeded. Please try again later.'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Failed to fetch news',
      error: error.message
    });
  }
};

// Get top headlines
export const getTopHeadlines = async (req, res) => {
  try {
    const { country = 'us', pageSize = 10 } = req.query;

    const newsResponse = await axios.get('https://newsapi.org/v2/top-headlines', {
      params: {
        q: 'education OR university OR college OR exam',
        country,
        pageSize: Math.min(pageSize, 20),
        apiKey: process.env.NEWS_API_KEY
      },
      timeout: 10000
    });

    if (newsResponse.data.status !== 'ok') {
      return res.status(400).json({
        success: false,
        message: 'Failed to fetch headlines from NewsAPI'
      });
    }

    const articles = newsResponse.data.articles.filter(article =>
      article.title &&
      article.description &&
      article.url
    );

    res.json({
      success: true,
      data: {
        articles,
        totalResults: newsResponse.data.totalResults
      }
    });
  } catch (error) {
    console.error('Headlines API error:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch headlines',
      error: error.message
    });
  }
};

// Summarize article
export const summarizeArticle = async (req, res) => {
  try {
    const { title, content, url } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Title and content are required for summarization'
      });
    }

    const articleText = `Title: ${title}\n\nContent: ${content}`;
    const prompt = `Please provide a concise, educational summary of this news article in 2-3 sentences. Focus on the key facts and educational implications:
${articleText}
Summary:`;

    const result = await model.generateContent(prompt);
    const summary = result.response.text();

    res.json({
      success: true,
      data: {
        summary: summary.trim(),
        originalTitle: title,
        url
      }
    });
  } catch (error) {
    console.error('Summarization error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to summarize article',
      error: error.message
    });
  }
};

// Get news by category
export const getNewsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { page = 1, pageSize = 10 } = req.query;

    const categoryKeywords = {
      'higher-education': 'university OR college OR "higher education" OR campus',
      'k12': 'school OR "K-12" OR elementary OR "high school" OR classroom',
      'online-learning': '"online learning" OR "e-learning" OR MOOC OR "distance education"',
      'exams': 'exam OR test OR SAT OR GRE OR GMAT OR TOEFL OR "entrance exam"',
      'technology': 'EdTech OR "educational technology" OR "learning app" OR "digital classroom"',
      'policy': '"education policy" OR "education reform" OR funding OR budget',
      'research': '"education research" OR study OR academic OR scientific',
      'careers': 'career OR job OR employment OR internship OR "job market"'
    };

    const searchQuery = categoryKeywords[category] || 'education';

    const newsResponse = await axios.get('https://newsapi.org/v2/everything', {
      params: {
        q: searchQuery,
        language: 'en',
        sortBy: 'publishedAt',
        page,
        pageSize: Math.min(pageSize, 20),
        from: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        apiKey: process.env.NEWS_API_KEY
      },
      timeout: 10000
    });

    if (newsResponse.data.status !== 'ok') {
      return res.status(400).json({
        success: false,
        message: 'Failed to fetch category news from NewsAPI'
      });
    }

    const articles = newsResponse.data.articles.filter(article =>
      article.title &&
      article.description &&
      article.url
    );

    res.json({
      success: true,
      data: {
        category,
        articles,
        totalResults: newsResponse.data.totalResults,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    });
  } catch (error) {
    console.error('Category news error:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch category news',
      error: error.message
    });
  }
};

