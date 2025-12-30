'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Flame, Calendar as CalendarIcon, Award, Loader2, CheckCircle } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function StreakPage() {
    const [loading, setLoading] = useState(true);
    const [streakData, setStreakData] = useState(null);
    const [checkingIn, setCheckingIn] = useState(false);

    useEffect(() => {
        fetchStreakData();
    }, []);

    const fetchStreakData = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/streak');
            setStreakData(data.streak || data);
        } catch (error) {
            toast.error('Failed to fetch streak data');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleCheckIn = async () => {
        setCheckingIn(true);
        try {
            const { data } = await api.post('/streak/check-in');
            setStreakData(data.streak || data);
            toast.success('Check-in successful! 🔥');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to check in');
            console.error(error);
        } finally {
            setCheckingIn(false);
        }
    };

    const getDayStatus = (day) => {
        if (!streakData?.calendar) return 'empty';
        const dayData = streakData.calendar.find(d => d.day === day);
        return dayData?.checkedIn ? 'checked' : 'empty';
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-secondary-900">Streak Tracking</h1>
                <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-white" />
                </div>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-12 h-12 animate-spin text-primary-500" />
                </div>
            ) : (
                <>
                    {/* Current Streak Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-8 text-white shadow-xl"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-orange-100 text-lg mb-2">Current Streak</p>
                                <div className="flex items-center space-x-3">
                                    <Flame className="w-16 h-16" />
                                    <span className="text-6xl font-bold">{streakData?.currentStreak || 0}</span>
                                    <span className="text-2xl">days</span>
                                </div>
                            </div>
                            <button
                                onClick={handleCheckIn}
                                disabled={checkingIn || streakData?.checkedInToday}
                                className="px-8 py-4 bg-white text-orange-600 rounded-lg font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center space-x-2"
                            >
                                {checkingIn ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        <span>Checking In...</span>
                                    </>
                                ) : streakData?.checkedInToday ? (
                                    <>
                                        <CheckCircle className="w-5 h-5" />
                                        <span>Checked In!</span>
                                    </>
                                ) : (
                                    <>
                                        <Flame className="w-5 h-5" />
                                        <span>Check In Today</span>
                                    </>
                                )}
                            </button>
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
                                    <p className="text-secondary-600 text-sm font-medium">Longest Streak</p>
                                    <p className="text-3xl font-bold text-primary-600 mt-1">
                                        {streakData?.longestStreak || 0} days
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
                                    <p className="text-secondary-600 text-sm font-medium">Total Check-ins</p>
                                    <p className="text-3xl font-bold text-primary-600 mt-1">
                                        {streakData?.totalCheckIns || 0}
                                    </p>
                                </div>
                                <CalendarIcon className="w-12 h-12 text-blue-500" />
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
                                        {streakData?.weekStreak || 0}/7 days
                                    </p>
                                </div>
                                <TrendingUp className="w-12 h-12 text-green-500" />
                            </div>
                        </motion.div>
                    </div>

                    {/* Calendar View */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="bg-white rounded-xl shadow-lg border border-primary-100 p-6"
                    >
                        <h2 className="text-2xl font-bold text-secondary-900 mb-6">Activity Calendar</h2>
                        <div className="grid grid-cols-7 gap-3">
                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                                <div key={day} className="text-center text-sm font-medium text-secondary-600">
                                    {day}
                                </div>
                            ))}
                            {Array.from({ length: 35 }, (_, i) => {
                                const status = getDayStatus(i);
                                return (
                                    <div
                                        key={i}
                                        className={`aspect-square rounded-lg flex items-center justify-center text-sm font-medium transition-all ${status === 'checked'
                                                ? 'bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-md'
                                                : 'bg-secondary-100 text-secondary-400'
                                            }`}
                                    >
                                        {status === 'checked' && <Flame className="w-4 h-4" />}
                                    </div>
                                );
                            })}
                        </div>
                    </motion.div>

                    {/* Milestones */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="bg-white rounded-xl shadow-lg border border-primary-100 p-6"
                    >
                        <h2 className="text-2xl font-bold text-secondary-900 mb-6">Milestones</h2>
                        <div className="space-y-4">
                            {[
                                { days: 7, label: '1 Week Streak', icon: '🎯', achieved: (streakData?.currentStreak || 0) >= 7 },
                                { days: 30, label: '1 Month Streak', icon: '🏆', achieved: (streakData?.currentStreak || 0) >= 30 },
                                { days: 100, label: '100 Day Streak', icon: '💯', achieved: (streakData?.currentStreak || 0) >= 100 },
                                { days: 365, label: '1 Year Streak', icon: '👑', achieved: (streakData?.currentStreak || 0) >= 365 },
                            ].map((milestone, index) => (
                                <div
                                    key={index}
                                    className={`flex items-center justify-between p-4 rounded-lg border-2 ${milestone.achieved
                                            ? 'border-green-300 bg-green-50'
                                            : 'border-secondary-200 bg-secondary-50'
                                        }`}
                                >
                                    <div className="flex items-center space-x-4">
                                        <span className="text-3xl">{milestone.icon}</span>
                                        <div>
                                            <p className="font-semibold text-secondary-900">{milestone.label}</p>
                                            <p className="text-sm text-secondary-600">{milestone.days} days</p>
                                        </div>
                                    </div>
                                    {milestone.achieved && (
                                        <CheckCircle className="w-6 h-6 text-green-600" />
                                    )}
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </>
            )}
        </div>
    );
}
