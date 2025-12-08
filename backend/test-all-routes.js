try {
    import('./routes/auth.js').then(() => console.log('auth ok'), e => console.error('auth fail', e));
    import('./routes/profile.js').then(() => console.log('profile ok'), e => console.error('profile fail', e));
    import('./routes/notes.js').then(() => console.log('notes ok'), e => console.error('notes fail', e));
    import('./routes/user.js').then(() => console.log('user ok'), e => console.error('user fail', e));
    import('./routes/debate.js').then(() => console.log('debate ok'), e => console.error('debate fail', e));
    import('./routes/chatbot.js').then(() => console.log('chatbot ok'), e => console.error('chatbot fail', e));
    import('./routes/news.js').then(() => console.log('news ok'), e => console.error('news fail', e));
    import('./routes/quiz.js').then(() => console.log('quiz ok'), e => console.error('quiz fail', e));
    import('./routes/streak.js').then(() => console.log('streak ok'), e => console.error('streak fail', e));
    import('./routes/studyplan.js').then(() => console.log('studyplan ok'), e => console.error('studyplan fail', e));
    import('./routes/summarizer.js').then(() => console.log('summarizer ok'), e => console.error('summarizer fail', e));
    import('./routes/gamification.js').then(() => console.log('gamification ok'), e => console.error('gamification fail', e));
    import('./routes/mentalHealth.js').then(() => console.log('mentalHealth ok'), e => console.error('mentalHealth fail', e));
    import('./routes/tts.js').then(() => console.log('tts ok'), e => console.error('tts fail', e));
} catch (err) {
    console.error('Test script error', err);
}
