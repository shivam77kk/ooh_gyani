'use client';

import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
    MessageSquare,
    Newspaper,
    Trophy,
    FileText,
    Users,
    Calendar,
    BookOpen,
    TrendingUp,
    Sparkles,
    Heart,
    ArrowRight,
    Zap
} from 'lucide-react';

const features = [
    { icon: MessageSquare, title: 'AI Chatbot', description: 'Ask questions and get instant AI-powered answers', href: '/dashboard/chatbot', color: 'from-blue-400 to-blue-600' },
    { icon: Newspaper, title: 'Education News', description: 'Stay updated with latest educational news', href: '/dashboard/news', color: 'from-purple-400 to-purple-600' },
    { icon: Trophy, title: 'Interactive Quizzes', description: 'Test your knowledge with AI-generated quizzes', href: '/dashboard/quiz', color: 'from-yellow-400 to-yellow-600' },
    { icon: FileText, title: 'Smart Summarizer', description: 'Summarize PDFs and texts instantly with AI', href: '/dashboard/summarizer', color: 'from-green-400 to-green-600' },
    { icon: Users, title: 'Debate Practice', description: 'Improve critical thinking with AI debates', href: '/dashboard/debate', color: 'from-red-400 to-red-600' },
    { icon: Calendar, title: 'Study Planner', description: 'Get personalized AI-powered study plans', href: '/dashboard/study-plan', color: 'from-indigo-400 to-indigo-600' },
    { icon: BookOpen, title: 'Smart Notes', description: 'Organize and share your study notes', href: '/dashboard/notes', color: 'from-pink-400 to-pink-600' },
    { icon: TrendingUp, title: 'Streak Tracking', description: 'Build consistent study habits', href: '/dashboard/streak', color: 'from-orange-400 to-orange-600' },
    { icon: Sparkles, title: 'Gamification', description: 'Earn points, badges, and level up', href: '/dashboard/gamification', color: 'from-cyan-400 to-cyan-600' },
    { icon: Heart, title: 'Mental Health', description: 'Track your mood and wellbeing', href: '/dashboard/mental-health', color: 'from-rose-400 to-rose-600' },
];

export default function DashboardPage() {
    const { user } = useAuth();

    return (
        <div className="space-y-8 pb-20 lg:pb-8">
            {/* Welcome Section */}
            <motion.div
                className="bg-gradient-to-r from-primary-500 to-primary-700 rounded-2xl p-8 text-white shadow-xl"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <h1 className="text-3xl md:text-4xl font-bold mb-2">
                    Welcome back, {user?.name}! 👋
                </h1>
                <p className="text-primary-100 text-lg">
                    Ready to continue your learning journey? Let's make today count!
                </p>
            </motion.div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <motion.div
                    className="bg-white rounded-xl p-6 shadow-lg border border-primary-100"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-secondary-600 text-sm font-medium">Current Streak</p>
                            <p className="text-3xl font-bold text-primary-600 mt-1">
                                {user?.gamification?.level || 0} days
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-white" />
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    className="bg-white rounded-xl p-6 shadow-lg border border-primary-100"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-secondary-600 text-sm font-medium">Total Points</p>
                            <p className="text-3xl font-bold text-primary-600 mt-1">
                                {user?.gamification?.points || 0}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-lg flex items-center justify-center">
                            <Sparkles className="w-6 h-6 text-white" />
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    className="bg-white rounded-xl p-6 shadow-lg border border-primary-100"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-secondary-600 text-sm font-medium">Level</p>
                            <p className="text-3xl font-bold text-primary-600 mt-1">
                                {user?.gamification?.level || 1}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-lg flex items-center justify-center">
                            <Zap className="w-6 h-6 text-white" />
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Features Grid */}
            <div>
                <h2 className="text-2xl font-bold text-secondary-900 mb-6">Explore Features</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {features.map((feature, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 * index }}
                        >
                            <Link href={feature.href}>
                                <div className="bg-white rounded-xl p-6 shadow-lg border border-primary-100 hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300 cursor-pointer group">
                                    <div className={`w-14 h-14 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                                        <feature.icon className="w-7 h-7 text-white" />
                                    </div>
                                    <h3 className="text-xl font-bold text-secondary-900 mb-2">
                                        {feature.title}
                                    </h3>
                                    <p className="text-secondary-600 mb-4">
                                        {feature.description}
                                    </p>
                                    <div className="flex items-center text-primary-600 font-medium group-hover:translate-x-2 transition-transform">
                                        <span>Get Started</span>
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </div>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
}
