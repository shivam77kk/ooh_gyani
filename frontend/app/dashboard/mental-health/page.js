'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Smile, Meh, Frown, Loader2, TrendingUp, Calendar, BookOpen } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function MentalHealthPage() {
    const [loading, setLoading] = useState(true);
    const [mood, setMood] = useState(null);
    const [note, setNote] = useState('');
    const [moodHistory, setMoodHistory] = useState([]);
    const [stats, setStats] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const moods = [
        { value: 'great', label: 'Great', icon: Smile, color: 'from-green-400 to-green-600', emoji: '😄' },
        { value: 'good', label: 'Good', icon: Smile, color: 'from-blue-400 to-blue-600', emoji: '🙂' },
        { value: 'okay', label: 'Okay', icon: Meh, color: 'from-yellow-400 to-yellow-600', emoji: '😐' },
        { value: 'bad', label: 'Bad', icon: Frown, color: 'from-orange-400 to-orange-600', emoji: '😟' },
        { value: 'terrible', label: 'Terrible', icon: Frown, color: 'from-red-400 to-red-600', emoji: '😢' },
    ];

    useEffect(() => {
        fetchMoodData();
    }, []);

    const fetchMoodData = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/mental-health');
            setMoodHistory(data.history || []);
            setStats(data.stats || null);
        } catch (error) {
            toast.error('Failed to fetch mood data');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitMood = async (e) => {
        e.preventDefault();
        if (!mood) {
            toast.error('Please select a mood');
            return;
        }

        setSubmitting(true);
        try {
            await api.post('/mental-health/log', {
                mood,
                note: note.trim() || undefined
            });
            toast.success('Mood logged successfully!');
            setMood(null);
            setNote('');
            fetchMoodData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to log mood');
            console.error(error);
        } finally {
            setSubmitting(false);
        }
    };

    const getMoodEmoji = (moodValue) => {
        const moodData = moods.find(m => m.value === moodValue);
        return moodData?.emoji || '😐';
    };

    const tips = [
        '💧 Stay hydrated - drink water regularly',
        '🧘 Take short breaks every hour',
        '🌳 Spend time outdoors when possible',
        '😴 Maintain a regular sleep schedule',
        '🤝 Connect with friends and family',
        '📝 Journal your thoughts and feelings',
        '🎵 Listen to calming music',
        '🏃 Exercise regularly for mental clarity',
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-secondary-900">Mental Health</h1>
                <div className="w-12 h-12 bg-gradient-to-br from-rose-400 to-rose-600 rounded-xl flex items-center justify-center">
                    <Heart className="w-6 h-6 text-white" />
                </div>
            </div>

            {/* Log Mood Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-lg border border-primary-100 p-8"
            >
                <h2 className="text-2xl font-bold text-secondary-900 mb-6">How are you feeling today?</h2>
                <form onSubmit={handleSubmitMood} className="space-y-6">
                    <div className="grid grid-cols-5 gap-4">
                        {moods.map((moodOption) => (
                            <button
                                key={moodOption.value}
                                type="button"
                                onClick={() => setMood(moodOption.value)}
                                className={`p-4 rounded-xl border-2 transition-all transform hover:scale-105 ${mood === moodOption.value
                                        ? `border-transparent bg-gradient-to-br ${moodOption.color} text-white shadow-lg`
                                        : 'border-secondary-200 hover:border-primary-300'
                                    }`}
                            >
                                <div className="text-4xl mb-2">{moodOption.emoji}</div>
                                <p className={`text-sm font-medium ${mood === moodOption.value ? 'text-white' : 'text-secondary-700'}`}>
                                    {moodOption.label}
                                </p>
                            </button>
                        ))}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-secondary-700 mb-2">
                            Add a note (optional)
                        </label>
                        <textarea
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="What's on your mind?"
                            className="w-full h-24 px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting || !mood}
                        className="w-full py-3 bg-gradient-to-r from-rose-500 to-rose-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
                    >
                        {submitting ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                <span>Logging...</span>
                            </>
                        ) : (
                            <>
                                <Heart className="w-5 h-5" />
                                <span>Log Mood</span>
                            </>
                        )}
                    </button>
                </form>
            </motion.div>

            {loading ? (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
                </div>
            ) : (
                <>
                    {/* Stats */}
                    {stats && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="bg-white rounded-xl shadow-lg border border-primary-100 p-6"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-secondary-600 text-sm font-medium">Average Mood</p>
                                        <p className="text-3xl font-bold text-primary-600 mt-1">
                                            {getMoodEmoji(stats.averageMood)}
                                        </p>
                                    </div>
                                    <TrendingUp className="w-12 h-12 text-green-500" />
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="bg-white rounded-xl shadow-lg border border-primary-100 p-6"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-secondary-600 text-sm font-medium">Total Logs</p>
                                        <p className="text-3xl font-bold text-primary-600 mt-1">
                                            {stats.totalLogs || 0}
                                        </p>
                                    </div>
                                    <Calendar className="w-12 h-12 text-blue-500" />
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="bg-white rounded-xl shadow-lg border border-primary-100 p-6"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-secondary-600 text-sm font-medium">This Week</p>
                                        <p className="text-3xl font-bold text-primary-600 mt-1">
                                            {stats.weekLogs || 0} logs
                                        </p>
                                    </div>
                                    <Heart className="w-12 h-12 text-rose-500" />
                                </div>
                            </motion.div>
                        </div>
                    )}

                    {/* Mood History */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="bg-white rounded-xl shadow-lg border border-primary-100 p-6"
                    >
                        <h2 className="text-2xl font-bold text-secondary-900 mb-6">Mood History</h2>
                        {moodHistory.length > 0 ? (
                            <div className="space-y-4">
                                {moodHistory.slice(0, 10).map((entry, index) => (
                                    <div
                                        key={index}
                                        className="flex items-start space-x-4 p-4 bg-primary-50 rounded-lg border border-primary-100"
                                    >
                                        <div className="text-3xl">{getMoodEmoji(entry.mood)}</div>
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="font-semibold text-secondary-900 capitalize">
                                                    {entry.mood}
                                                </span>
                                                <span className="text-sm text-secondary-600">
                                                    {new Date(entry.createdAt || entry.date).toLocaleDateString()}
                                                </span>
                                            </div>
                                            {entry.note && (
                                                <p className="text-sm text-secondary-700">{entry.note}</p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-center text-secondary-600 py-12">No mood logs yet. Start tracking your mood today!</p>
                        )}
                    </motion.div>

                    {/* Wellness Tips */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="bg-white rounded-xl shadow-lg border border-primary-100 p-6"
                    >
                        <h2 className="text-2xl font-bold text-secondary-900 mb-6 flex items-center">
                            <BookOpen className="w-6 h-6 mr-2 text-rose-500" />
                            Wellness Tips
                        </h2>
                        <div className="grid md:grid-cols-2 gap-4">
                            {tips.map((tip, index) => (
                                <div
                                    key={index}
                                    className="p-4 bg-gradient-to-br from-rose-50 to-pink-50 border border-rose-200 rounded-lg"
                                >
                                    <p className="text-secondary-700">{tip}</p>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </>
            )}
        </div>
    );
}
