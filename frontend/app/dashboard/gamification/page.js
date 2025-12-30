'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Trophy, Award, Star, Zap, Loader2, TrendingUp } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';

export default function GamificationPage() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [gamificationData, setGamificationData] = useState(null);

    useEffect(() => {
        fetchGamificationData();
    }, []);

    const fetchGamificationData = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/gamification');
            setGamificationData(data.gamification || data);
        } catch (error) {
            toast.error('Failed to fetch gamification data');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const level = gamificationData?.level || user?.gamification?.level || 1;
    const points = gamificationData?.points || user?.gamification?.points || 0;
    const nextLevelPoints = level * 100;
    const progress = (points % nextLevelPoints) / nextLevelPoints * 100;

    const badges = gamificationData?.badges || [
        { name: 'First Steps', description: 'Completed first quiz', earned: true, icon: '🎯' },
        { name: 'Knowledge Seeker', description: 'Read 10 articles', earned: true, icon: '📚' },
        { name: 'Debate Master', description: 'Won 5 debates', earned: false, icon: '🗣️' },
        { name: 'Study Warrior', description: '7 day streak', earned: false, icon: '⚔️' },
    ];

    const achievements = gamificationData?.achievements || [
        { title: 'Quiz Champion', description: 'Scored 100% on a quiz', points: 50, completed: true },
        { title: 'Consistent Learner', description: 'Maintained a 30-day streak', points: 100, completed: false },
        { title: 'Social Butterfly', description: 'Shared 10 notes', points: 30, completed: false },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-secondary-900">Gamification</h1>
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-xl flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-white" />
                </div>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-12 h-12 animate-spin text-primary-500" />
                </div>
            ) : (
                <>
                    {/* Level & Points Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-gradient-to-r from-cyan-500 to-cyan-600 rounded-xl p-8 text-white shadow-xl"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <p className="text-cyan-100 text-lg mb-2">Your Level</p>
                                <div className="flex items-center space-x-4">
                                    <Zap className="w-12 h-12" />
                                    <span className="text-5xl font-bold">Level {level}</span>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-cyan-100 text-lg mb-2">Total Points</p>
                                <div className="flex items-center space-x-2">
                                    <Star className="w-8 h-8" />
                                    <span className="text-4xl font-bold">{points}</span>
                                </div>
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between text-sm mb-2">
                                <span>Progress to Level {level + 1}</span>
                                <span>{Math.floor(progress)}%</span>
                            </div>
                            <div className="w-full bg-cyan-700 rounded-full h-3">
                                <div
                                    className="bg-white h-3 rounded-full transition-all duration-500"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                            <p className="text-cyan-100 text-sm mt-2">
                                {nextLevelPoints - (points % nextLevelPoints)} points to next level
                            </p>
                        </div>
                    </motion.div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="bg-white rounded-xl shadow-lg border border-primary-100 p-6"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-secondary-600 text-sm font-medium">Badges Earned</p>
                                    <p className="text-3xl font-bold text-primary-600 mt-1">
                                        {badges.filter(b => b.earned).length}/{badges.length}
                                    </p>
                                </div>
                                <Award className="w-12 h-12 text-yellow-500" />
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
                                    <p className="text-secondary-600 text-sm font-medium">Achievements</p>
                                    <p className="text-3xl font-bold text-primary-600 mt-1">
                                        {achievements.filter(a => a.completed).length}/{achievements.length}
                                    </p>
                                </div>
                                <Trophy className="w-12 h-12 text-blue-500" />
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
                                    <p className="text-secondary-600 text-sm font-medium">Rank</p>
                                    <p className="text-3xl font-bold text-primary-600 mt-1">
                                        #{gamificationData?.rank || 'N/A'}
                                    </p>
                                </div>
                                <TrendingUp className="w-12 h-12 text-green-500" />
                            </div>
                        </motion.div>
                    </div>

                    {/* Badges Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="bg-white rounded-xl shadow-lg border border-primary-100 p-6"
                    >
                        <h2 className="text-2xl font-bold text-secondary-900 mb-6">Badges</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {badges.map((badge, index) => (
                                <div
                                    key={index}
                                    className={`p-4 rounded-xl border-2 text-center transition-all ${badge.earned
                                            ? 'border-yellow-300 bg-yellow-50 shadow-md'
                                            : 'border-secondary-200 bg-secondary-50 opacity-60'
                                        }`}
                                >
                                    <div className="text-4xl mb-2">{badge.icon}</div>
                                    <h3 className="font-semibold text-secondary-900 text-sm mb-1">{badge.name}</h3>
                                    <p className="text-xs text-secondary-600">{badge.description}</p>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Achievements Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="bg-white rounded-xl shadow-lg border border-primary-100 p-6"
                    >
                        <h2 className="text-2xl font-bold text-secondary-900 mb-6">Achievements</h2>
                        <div className="space-y-4">
                            {achievements.map((achievement, index) => (
                                <div
                                    key={index}
                                    className={`flex items-center justify-between p-4 rounded-lg border-2 ${achievement.completed
                                            ? 'border-green-300 bg-green-50'
                                            : 'border-secondary-200 bg-secondary-50'
                                        }`}
                                >
                                    <div className="flex items-center space-x-4">
                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${achievement.completed ? 'bg-green-500' : 'bg-secondary-300'
                                            }`}>
                                            <Trophy className="w-6 h-6 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-secondary-900">{achievement.title}</h3>
                                            <p className="text-sm text-secondary-600">{achievement.description}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-bold text-cyan-600">+{achievement.points}</p>
                                        <p className="text-xs text-secondary-600">points</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Points Breakdown */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                        className="bg-white rounded-xl shadow-lg border border-primary-100 p-6"
                    >
                        <h2 className="text-2xl font-bold text-secondary-900 mb-6">How to Earn Points</h2>
                        <div className="grid md:grid-cols-2 gap-4">
                            {[
                                { action: 'Complete a quiz', points: 10 },
                                { action: 'Perfect quiz score', points: 25 },
                                { action: 'Daily check-in', points: 5 },
                                { action: 'Create a note', points: 3 },
                                { action: 'Win a debate', points: 15 },
                                { action: 'Summarize an article', points: 5 },
                                { action: '7-day streak', points: 50 },
                                { action: 'Share a note', points: 10 },
                            ].map((item, index) => (
                                <div key={index} className="flex items-center justify-between p-3 bg-primary-50 rounded-lg">
                                    <span className="text-secondary-700">{item.action}</span>
                                    <span className="font-bold text-cyan-600">+{item.points}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </>
            )}
        </div>
    );
}
