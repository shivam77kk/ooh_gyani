'use client';

import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';
import { User, Mail, BookOpen, Settings } from 'lucide-react';

export default function ProfilePage() {
    const { user } = useAuth();

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-secondary-900">Profile</h1>
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-400 to-indigo-600 rounded-xl flex items-center justify-center">
                    <User className="w-6 h-6 text-white" />
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="lg:col-span-1 bg-white rounded-xl shadow-lg border border-primary-100 p-8 text-center"
                >
                    <div className="w-24 h-24 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <User className="w-12 h-12 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-secondary-900 mb-2">{user?.name}</h2>
                    <p className="text-secondary-600 mb-6">{user?.email}</p>
                    <div className="space-y-3">
                        <div className="p-4 bg-primary-50 rounded-lg">
                            <p className="text-sm text-secondary-600">Level</p>
                            <p className="text-2xl font-bold text-primary-600">{user?.gamification?.level || 1}</p>
                        </div>
                        <div className="p-4 bg-primary-50 rounded-lg">
                            <p className="text-sm text-secondary-600">Points</p>
                            <p className="text-2xl font-bold text-primary-600">{user?.gamification?.points || 0}</p>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="lg:col-span-2 bg-white rounded-xl shadow-lg border border-primary-100 p-8"
                >
                    <h3 className="text-xl font-bold text-secondary-900 mb-6">Profile Information</h3>
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-secondary-700 mb-2 flex items-center">
                                <User className="w-4 h-4 mr-2" />
                                Full Name
                            </label>
                            <input
                                type="text"
                                value={user?.name || ''}
                                disabled
                                className="w-full px-4 py-3 border border-secondary-300 rounded-lg bg-secondary-50 text-secondary-700"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-secondary-700 mb-2 flex items-center">
                                <Mail className="w-4 h-4 mr-2" />
                                Email Address
                            </label>
                            <input
                                type="email"
                                value={user?.email || ''}
                                disabled
                                className="w-full px-4 py-3 border border-secondary-300 rounded-lg bg-secondary-50 text-secondary-700"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-secondary-700 mb-2 flex items-center">
                                <BookOpen className="w-4 h-4 mr-2" />
                                Study Subjects
                            </label>
                            <input
                                type="text"
                                value={user?.studySubjects?.join(', ') || 'Not set'}
                                disabled
                                className="w-full px-4 py-3 border border-secondary-300 rounded-lg bg-secondary-50 text-secondary-700"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-secondary-700 mb-2 flex items-center">
                                <Settings className="w-4 h-4 mr-2" />
                                Account Status
                            </label>
                            <div className="flex items-center space-x-2">
                                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                <span className="text-secondary-700">Active</span>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
