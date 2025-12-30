# Ooh-gyani Frontend

AI-Powered Learning Platform built with Next.js 14, React 18, and Tailwind CSS.

## 🚀 Features

### Core Features
- ✅ **User Authentication** - Email/password registration and login
- ✅ **AI Chatbot** - Ask questions and get AI-powered explanations
- ✅ **Education News** - Latest education news with AI summarization
- ✅ **Interactive Quizzes** - Generate quizzes with leaderboard and statistics
- ✅ **Smart Summarizer** - Summarize text and PDF documents
- ✅ **Debate Practice** - AI-powered debate coaching
- ✅ **Study Planner** - Personalized study plan generation
- ✅ **Smart Notes** - Create, edit, and manage study notes
- ✅ **Streak Tracking** - Daily check-in and streak milestones
- ✅ **Gamification** - Points, levels, badges, and achievements
- ✅ **Mental Health** - Mood tracking and wellness tips
- ✅ **User Profile** - View and manage profile

### UI/UX Features
- 🎨 Modern light blue and white theme
- ✨ Smooth animations with Framer Motion
- 📱 Fully responsive design
- 🔔 Toast notifications for user feedback
- 🎯 Tab-based navigation for complex features
- 🌊 Gradient backgrounds and effects

## 🛠️ Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **UI Library**: React 18+
- **Styling**: Tailwind CSS, PostCSS, Autoprefixer
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **Notifications**: React Hot Toast
- **Authentication**: JWT with js-cookie
- **OAuth**: @react-oauth/google (Coming Soon)

## 📦 Installation

```bash
# Install dependencies
npm install

# Create environment file
cp .env.local.example .env.local

# Update .env.local with your values
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
```

## 🚀 Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

The application will be available at `http://localhost:3000`

## 📁 Project Structure

```
frontend/
├── app/
│   ├── auth/
│   │   ├── login/page.js          # Login page
│   │   └── register/page.js       # Registration page
│   ├── dashboard/
│   │   ├── layout.js              # Dashboard layout with sidebar
│   │   ├── page.js                # Main dashboard
│   │   ├── chatbot/page.js        # AI Chatbot
│   │   ├── news/page.js           # Education News
│   │   ├── quiz/page.js           # Interactive Quizzes
│   │   ├── summarizer/page.js     # Smart Summarizer
│   │   ├── debate/page.js         # Debate Practice
│   │   ├── study-plan/page.js     # Study Planner
│   │   ├── notes/page.js          # Smart Notes
│   │   ├── streak/page.js         # Streak Tracking
│   │   ├── gamification/page.js   # Gamification
│   │   ├── mental-health/page.js  # Mental Health
│   │   └── profile/page.js        # User Profile
│   ├── components/
│   │   ├── GoogleAuthButton.js    # Google OAuth button
│   │   ├── Navbar.js              # Dashboard navbar
│   │   └── Sidebar.js             # Dashboard sidebar
│   ├── contexts/
│   │   └── AuthContext.js         # Authentication context
│   ├── lib/
│   │   ├── api.js                 # Axios instance
│   │   └── auth.js                # Auth utilities
│   ├── globals.css                # Global styles
│   └── layout.js                  # Root layout
├── public/
│   └── logo.svg                   # Application logo
├── .env.local                     # Environment variables
├── next.config.js                 # Next.js configuration
├── tailwind.config.js             # Tailwind configuration
└── package.json                   # Dependencies
```

## 🎨 Design System

### Colors
- **Primary**: Light Blue (#0ea5e9, #38bdf8, #7dd3fc)
- **Secondary**: Gray (#0f172a, #1e293b, #334155)
- **Accent**: Feature-specific gradients

### Animations
- Fade in/out
- Slide up/down
- Scale in
- Float effect
- Pulse slow

## 🔌 API Integration

All API calls are made through the Axios instance in `lib/api.js`:

```javascript
import api from '@/lib/api';

// Example: Fetch quiz data
const { data } = await api.get('/quiz/history');
```

### Authentication
- JWT tokens stored in cookies
- Automatic token attachment via Axios interceptor
- 401 error handling with redirect to login

## 🧪 Testing

The application has been tested in Chrome with the following verified:
- ✅ All pages load correctly
- ✅ All forms are functional
- ✅ All buttons are clickable
- ✅ Navigation works properly
- ✅ Animations are smooth
- ✅ Responsive design works
- ✅ No console errors

## 🚀 Deployment

### Environment Variables
Set the following in production:
```
NEXT_PUBLIC_API_URL=https://your-api-domain.com/api
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_production_client_id
```

### Build
```bash
npm run build
npm start
```

## 📝 Notes

- Google OAuth is currently disabled (Coming Soon badge)
- Backend must be running on the configured API URL
- All features require backend API keys to be configured

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

MIT License
