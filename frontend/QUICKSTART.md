# 🚀 Quick Start Guide - Ooh-gyani Frontend

## ⚠️ IMPORTANT: Node.js PATH Issue

Node.js is installed but not recognized in PowerShell. You have **2 options**:

### Option 1: Restart PowerShell (Recommended)
1. **Close this PowerShell window completely**
2. **Open a NEW PowerShell window**
3. Navigate to frontend: `cd c:\Users\rocke\OneDrive\Desktop\ooh_gyani\frontend`
4. Run: `npm install`
5. Run: `npm run dev`

### Option 2: Use Batch Scripts (Easier)
1. **Double-click** `setup.bat` to install dependencies
2. **Double-click** `start-frontend.bat` to start the server
3. Open browser to http://localhost:3000

---

## 📋 Step-by-Step Instructions

### 1. Start Backend (Required First!)
```powershell
cd c:\Users\rocke\OneDrive\Desktop\ooh_gyani\backend
npm start
```
✅ Backend should be running on http://localhost:5000

### 2. Install Frontend Dependencies
**Option A - PowerShell (after restart):**
```powershell
cd c:\Users\rocke\OneDrive\Desktop\ooh_gyani\frontend
npm install
```

**Option B - Batch Script:**
- Double-click `setup.bat`

### 3. Start Frontend
**Option A - PowerShell:**
```powershell
npm run dev
```

**Option B - Batch Script:**
- Double-click `start-frontend.bat`

### 4. Open in Browser
Navigate to: **http://localhost:3000**

---

## 🧪 Testing Checklist

Once the frontend is running:

### Landing Page
- [ ] Page loads without errors
- [ ] Animations work smoothly
- [ ] "Get Started" and "Sign In" buttons work

### Registration
- [ ] Navigate to /auth/register
- [ ] Fill in name, email, password
- [ ] Password strength indicator shows
- [ ] Submit form
- [ ] Should redirect to dashboard

### Login
- [ ] Navigate to /auth/login
- [ ] Enter email and password
- [ ] Submit form
- [ ] Should redirect to dashboard

### Dashboard
- [ ] Welcome message shows your name
- [ ] Stats cards display (streak, points, level)
- [ ] All 10 feature cards are visible
- [ ] Click on each feature card

### Features to Test
1. **AI Chatbot** (/dashboard/chatbot)
   - [ ] Ask a question
   - [ ] Get AI response
   - [ ] Try "Explain Topic" tab

2. **News** (/dashboard/news)
   - [ ] News articles load
   - [ ] Click "Summarize" button
   - [ ] Pagination works

3. **Quiz** (/dashboard/quiz)
   - [ ] Enter topic and generate quiz
   - [ ] Answer questions
   - [ ] See results

4. **Summarizer** (/dashboard/summarizer)
   - [ ] Paste text
   - [ ] Generate summary
   - [ ] Copy summary

5. **Notes** (/dashboard/notes)
   - [ ] Create new note
   - [ ] Edit note
   - [ ] Delete note
   - [ ] Search notes

6. **Profile** (/dashboard/profile)
   - [ ] View profile information
   - [ ] See gamification stats

### Responsive Design
- [ ] Resize browser window
- [ ] Test on mobile size (375px)
- [ ] Test on tablet size (768px)
- [ ] Sidebar becomes bottom nav on mobile

---

## 🐛 Common Issues & Solutions

### "npm is not recognized"
**Solution**: Restart PowerShell or use the batch scripts

### "Failed to fetch" errors
**Solution**: Make sure backend is running on port 5000
```powershell
cd c:\Users\rocke\OneDrive\Desktop\ooh_gyani\backend
npm start
```

### Port 3000 already in use
**Solution**: Kill the process or use a different port
```powershell
npm run dev -- -p 3001
```

### Google OAuth not working
**Solution**: Update `.env.local` with correct Google Client ID from backend

### Blank page or errors in browser
**Solution**: 
1. Open browser DevTools (F12)
2. Check Console tab for errors
3. Check Network tab for failed requests

---

## 📊 Expected Behavior

### Successful Setup
✅ No errors in PowerShell
✅ Frontend starts on http://localhost:3000
✅ Browser opens automatically or manually navigate
✅ Landing page loads with animations
✅ Can register/login
✅ Dashboard shows after login
✅ All features are accessible

### Backend Connection
✅ API calls to http://localhost:5000/api/*
✅ Chatbot returns AI responses
✅ News articles load
✅ Quiz generates questions
✅ Summarizer processes text
✅ Notes CRUD operations work

---

## 🎯 Next Steps After Setup

1. **Create an account** using the registration page
2. **Login** with your credentials
3. **Explore the dashboard** and all features
4. **Test each feature** with the backend
5. **Report any errors** you encounter

---

## 📝 Notes

- **Backend must be running** for features to work
- **Chrome browser** is recommended for testing
- **Check browser console** (F12) for any errors
- **All data** is stored in MongoDB database
- **Google OAuth** requires additional setup in Google Cloud Console

---

## 🆘 Need Help?

If you encounter issues:
1. Check browser console (F12 → Console tab)
2. Check PowerShell for error messages
3. Verify backend is running
4. Try restarting both frontend and backend
5. Clear browser cache and cookies

---

**Ready to start? Follow the steps above!** 🚀
