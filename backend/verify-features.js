import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

async function verify() {
    try {
        // 1. Create unique user
        const email = `test${Date.now()}@example.com`;
        const password = 'Password123';

        console.log('Registering test user:', email);
        try {
            await axios.post(`${API_URL}/auth/register`, {
                name: 'Test User',
                email,
                password
            });
        } catch (e) {
            console.log('Register failed (might exist or error):', e.response?.data || e.message);
        }

        console.log('Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email,
            password
        });
        const token = loginRes.data.token;
        console.log('Got token');

        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };

        // 2. Test Gamification
        console.log('Testing Gamification: Get Profile');
        const gamificationRes = await axios.get(`${API_URL}/gamification/profile`, config);
        console.log('Gamification Profile Success:', gamificationRes.data.success);

        console.log('Testing Gamification: Add Points');
        const pointsRes = await axios.post(`${API_URL}/gamification/points`, { points: 50 }, config);
        console.log('Points Added:', pointsRes.data.success);

        // 3. Test Mental Health
        console.log('Testing Mental Health Analysis');
        const mhRes = await axios.post(`${API_URL}/mental-health/analyze`, {
            mood: 'stressed',
            text: 'I have too many exams next week and I feel overwhelmed.'
        }, config);
        console.log('Mental Health Analysis:', mhRes.data.success, 'Level:', mhRes.data.data.stressLevel);

        // 4. Test Accessibility (TTS)
        console.log('Testing TTS');
        const ttsRes = await axios.post(`${API_URL}/tts/speak`, {
            text: 'Hello, this is a test.'
        }, config);
        console.log('TTS URL:', ttsRes.data.success);

        // 5. Test Debate (Analyze Argument)
        console.log('Testing Debate Coach');
        const debateRes = await axios.post(`${API_URL}/debates/analyze`, {
            topic: 'Climate Change',
            stance: 'For',
            text: 'Climate change is real because temperatures are rising globally.'
        }, config);
        console.log('Debate Analysis:', debateRes.data.success, 'Score:', debateRes.data.data.score);

        console.log('ALL TESTS PASSED');

    } catch (error) {
        console.error('VERIFICATION FAILED:', error.response ? error.response.data : error.message);
        if (error.response?.data) console.error(JSON.stringify(error.response.data, null, 2));
    }
}

verify();
