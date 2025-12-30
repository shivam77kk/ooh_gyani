'use client';

import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
    Brain,
    BookOpen,
    Sparkles,
    TrendingUp,
    Users,
    Zap,
    MessageSquare,
    Newspaper,
    Trophy,
    FileText,
    Heart,
    Calendar
} from 'lucide-react';
import Image from 'next/image';

export default function LandingPage() {
    const router = useRouter();

    const features = [
        { icon: MessageSquare, title: 'AI Chatbot', description: 'Get instant answers to your study questions' },
        { icon: Newspaper, title: 'Education News', description: 'Stay updated with latest educational news' },
        { icon: Trophy, title: 'Interactive Quizzes', description: 'Test your knowledge with AI-generated quizzes' },
        { icon: FileText, title: 'Smart Summarizer', description: 'Summarize PDFs and texts instantly' },
        { icon: Users, title: 'Debate Practice', description: 'Improve critical thinking with AI debates' },
        { icon: Calendar, title: 'Study Planner', description: 'Get personalized study plans' },
        { icon: BookOpen, title: 'Smart Notes', description: 'Organize and share your notes' },
        { icon: TrendingUp, title: 'Streak Tracking', description: 'Build consistent study habits' },
        { icon: Sparkles, title: 'Gamification', description: 'Earn points and badges' },
        { icon: Heart, title: 'Mental Health', description: 'Track your mood and wellbeing' },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100">
            {/* Navbar */}
            <nav className="fixed top-0 w-full z-50 glass border-b border-primary-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <motion.div
                            className="flex items-center space-x-3"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg flex items-center justify-center">
                                <Brain className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-2xl font-bold gradient-text">Ooh-gyani</span>
                        </motion.div>

                        <motion.div
                            className="flex items-center space-x-4"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            <button
                                onClick={() => router.push('/auth/login')}
                                className="px-4 py-2 text-primary-600 hover:text-primary-700 font-medium transition-colors"
                            >
                                Login
                            </button>
                            <button
                                onClick={() => router.push('/auth/register')}
                                className="px-6 py-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg font-medium shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 btn-hover"
                            >
                                Get Started
                            </button>
                        </motion.div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.7 }}
                        >
                            <h1 className="text-5xl md:text-6xl font-bold text-secondary-900 mb-6">
                                Your AI-Powered
                                <span className="gradient-text block mt-2">Learning Companion</span>
                            </h1>
                            <p className="text-xl text-secondary-600 mb-8">
                                Master any subject with intelligent chatbots, personalized study plans,
                                interactive quizzes, and real-time educational news. All powered by advanced AI.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <button
                                    onClick={() => router.push('/auth/register')}
                                    className="px-8 py-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg font-semibold text-lg shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 btn-hover"
                                >
                                    Start Learning Free
                                </button>
                                <button
                                    onClick={() => router.push('/auth/login')}
                                    className="px-8 py-4 bg-white text-primary-600 rounded-lg font-semibold text-lg shadow-lg hover:shadow-xl border-2 border-primary-200 hover:border-primary-300 transform hover:scale-105 transition-all duration-300"
                                >
                                    Sign In
                                </button>
                            </div>
                        </motion.div>

                        {/* 3D Hero Animation */}
                        <motion.div
                            className="relative h-96 flex items-center justify-center"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.7, delay: 0.2 }}
                        >
                            <div className="relative w-full h-full flex items-center justify-center">
                                <motion.div
                                    className="absolute w-64 h-64 bg-gradient-to-br from-primary-300 to-primary-500 rounded-full opacity-20 blur-3xl"
                                    animate={{
                                        scale: [1, 1.2, 1],
                                        rotate: [0, 180, 360],
                                    }}
                                    transition={{
                                        duration: 10,
                                        repeat: Infinity,
                                        ease: "linear"
                                    }}
                                />
                                <motion.div
                                    className="relative z-10 w-72 h-72 bg-gradient-to-br from-primary-400 to-primary-600 rounded-3xl shadow-2xl flex items-center justify-center"
                                    animate={{
                                        y: [0, -20, 0],
                                    }}
                                    transition={{
                                        duration: 3,
                                        repeat: Infinity,
                                        ease: "easeInOut"
                                    }}
                                >
                                    <Brain className="w-32 h-32 text-white" />
                                </motion.div>
                                <motion.div
                                    className="absolute top-10 right-10 w-20 h-20 bg-white rounded-2xl shadow-xl flex items-center justify-center"
                                    animate={{
                                        y: [0, -15, 0],
                                        rotate: [0, 10, 0],
                                    }}
                                    transition={{
                                        duration: 2,
                                        repeat: Infinity,
                                        ease: "easeInOut",
                                        delay: 0.5
                                    }}
                                >
                                    <Sparkles className="w-10 h-10 text-primary-500" />
                                </motion.div>
                                <motion.div
                                    className="absolute bottom-10 left-10 w-16 h-16 bg-white rounded-xl shadow-xl flex items-center justify-center"
                                    animate={{
                                        y: [0, -10, 0],
                                        rotate: [0, -10, 0],
                                    }}
                                    transition={{
                                        duration: 2.5,
                                        repeat: Infinity,
                                        ease: "easeInOut",
                                        delay: 1
                                    }}
                                >
                                    <BookOpen className="w-8 h-8 text-primary-500" />
                                </motion.div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        className="text-center mb-16"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                    >
                        <h2 className="text-4xl font-bold text-secondary-900 mb-4">
                            Everything You Need to <span className="gradient-text">Excel</span>
                        </h2>
                        <p className="text-xl text-secondary-600 max-w-2xl mx-auto">
                            Powerful AI-driven features designed to enhance your learning experience
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feature, index) => (
                            <motion.div
                                key={index}
                                className="p-6 bg-gradient-to-br from-primary-50 to-white rounded-2xl shadow-lg hover:shadow-2xl border border-primary-100 card-hover"
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                            >
                                <div className="w-14 h-14 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center mb-4">
                                    <feature.icon className="w-7 h-7 text-white" />
                                </div>
                                <h3 className="text-xl font-bold text-secondary-900 mb-2">
                                    {feature.title}
                                </h3>
                                <p className="text-secondary-600">
                                    {feature.description}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary-500 to-primary-700">
                <div className="max-w-4xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                    >
                        <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                            Ready to Transform Your Learning?
                        </h2>
                        <p className="text-xl text-primary-100 mb-8">
                            Join thousands of students already using Ooh-gyani to achieve their academic goals
                        </p>
                        <button
                            onClick={() => router.push('/auth/register')}
                            className="px-10 py-4 bg-white text-primary-600 rounded-lg font-bold text-lg shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300"
                        >
                            Get Started Now - It's Free!
                        </button>
                    </motion.div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-8 px-4 sm:px-6 lg:px-8 bg-secondary-900 text-white">
                <div className="max-w-7xl mx-auto text-center">
                    <p className="text-secondary-400">
                        © 2025 Ooh-gyani. All rights reserved. Empowering learners with AI.
                    </p>
                </div>
            </footer>
        </div>
    );
}
