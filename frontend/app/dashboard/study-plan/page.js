'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Loader2, BookOpen, Clock, Target, Lightbulb, CheckCircle } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function StudyPlanPage() {
    const [activeTab, setActiveTab] = useState('generate');
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        subject: '',
        studyHours: 10,
        deadline: '',
        currentLevel: 'intermediate',
        studyGoals: '',
        preferredStudyTime: 'flexible',
        learningStyle: 'mixed'
    });
    const [studyPlan, setStudyPlan] = useState(null);
    const [tips, setTips] = useState([]);
    const [adjustmentData, setAdjustmentData] = useState({
        completedHours: 0,
        strugglingAreas: '',
        adjustmentReason: ''
    });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleGeneratePlan = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await api.post('/studyplan/generate', {
                ...formData,
                studyHours: parseInt(formData.studyHours)
            });
            setStudyPlan(data.plan || data.studyPlan || data);
            toast.success('Study plan generated!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to generate study plan');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdjustPlan = async (e) => {
        e.preventDefault();
        if (!studyPlan) {
            toast.error('Generate a plan first');
            return;
        }

        setLoading(true);
        try {
            const { data } = await api.post('/studyplan/adjust', {
                originalPlan: JSON.stringify(studyPlan),
                completedHours: parseInt(adjustmentData.completedHours),
                strugglingAreas: adjustmentData.strugglingAreas,
                adjustmentReason: adjustmentData.adjustmentReason
            });
            setStudyPlan(data.adjustedPlan || data.plan || data);
            toast.success('Study plan adjusted!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to adjust plan');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchTips = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/studyplan/tips');
            setTips(data.tips || []);
        } catch (error) {
            toast.error('Failed to fetch tips');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        if (tab === 'tips' && tips.length === 0) {
            fetchTips();
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-secondary-900">Study Planner</h1>
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-400 to-indigo-600 rounded-xl flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-white" />
                </div>
            </div>

            {/* Tabs */}
            <div className="flex space-x-2 border-b border-primary-200">
                <button
                    onClick={() => handleTabChange('generate')}
                    className={`px-6 py-3 font-medium transition-colors flex items-center space-x-2 ${activeTab === 'generate'
                            ? 'text-primary-600 border-b-2 border-primary-600'
                            : 'text-secondary-600 hover:text-secondary-900'
                        }`}
                >
                    <Calendar className="w-4 h-4" />
                    <span>Generate Plan</span>
                </button>
                <button
                    onClick={() => handleTabChange('adjust')}
                    className={`px-6 py-3 font-medium transition-colors flex items-center space-x-2 ${activeTab === 'adjust'
                            ? 'text-primary-600 border-b-2 border-primary-600'
                            : 'text-secondary-600 hover:text-secondary-900'
                        }`}
                >
                    <Target className="w-4 h-4" />
                    <span>Adjust Plan</span>
                </button>
                <button
                    onClick={() => handleTabChange('tips')}
                    className={`px-6 py-3 font-medium transition-colors flex items-center space-x-2 ${activeTab === 'tips'
                            ? 'text-primary-600 border-b-2 border-primary-600'
                            : 'text-secondary-600 hover:text-secondary-900'
                        }`}
                >
                    <Lightbulb className="w-4 h-4" />
                    <span>Study Tips</span>
                </button>
            </div>

            {/* Generate Plan Tab */}
            {activeTab === 'generate' && (
                <div className="grid lg:grid-cols-2 gap-6">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white rounded-xl shadow-lg border border-primary-100 p-6"
                    >
                        <h2 className="text-xl font-bold text-secondary-900 mb-6">Create Study Plan</h2>
                        <form onSubmit={handleGeneratePlan} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-secondary-700 mb-2">
                                    Subject
                                </label>
                                <input
                                    type="text"
                                    name="subject"
                                    value={formData.subject}
                                    onChange={handleInputChange}
                                    placeholder="e.g., Mathematics, Physics, History"
                                    className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-secondary-700 mb-2">
                                    Study Hours per Week: {formData.studyHours}
                                </label>
                                <input
                                    type="range"
                                    name="studyHours"
                                    min="1"
                                    max="40"
                                    value={formData.studyHours}
                                    onChange={handleInputChange}
                                    className="w-full"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-secondary-700 mb-2">
                                    Deadline
                                </label>
                                <input
                                    type="date"
                                    name="deadline"
                                    value={formData.deadline}
                                    onChange={handleInputChange}
                                    min={new Date().toISOString().split('T')[0]}
                                    className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-secondary-700 mb-2">
                                    Current Level
                                </label>
                                <select
                                    name="currentLevel"
                                    value={formData.currentLevel}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                                >
                                    <option value="beginner">Beginner</option>
                                    <option value="intermediate">Intermediate</option>
                                    <option value="advanced">Advanced</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-secondary-700 mb-2">
                                    Preferred Study Time
                                </label>
                                <select
                                    name="preferredStudyTime"
                                    value={formData.preferredStudyTime}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                                >
                                    <option value="morning">Morning</option>
                                    <option value="afternoon">Afternoon</option>
                                    <option value="evening">Evening</option>
                                    <option value="night">Night</option>
                                    <option value="flexible">Flexible</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-secondary-700 mb-2">
                                    Learning Style
                                </label>
                                <select
                                    name="learningStyle"
                                    value={formData.learningStyle}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                                >
                                    <option value="visual">Visual</option>
                                    <option value="auditory">Auditory</option>
                                    <option value="kinesthetic">Kinesthetic</option>
                                    <option value="reading">Reading/Writing</option>
                                    <option value="mixed">Mixed</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-secondary-700 mb-2">
                                    Study Goals (Optional)
                                </label>
                                <textarea
                                    name="studyGoals"
                                    value={formData.studyGoals}
                                    onChange={handleInputChange}
                                    placeholder="What do you want to achieve?"
                                    className="w-full h-20 px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        <span>Generating...</span>
                                    </>
                                ) : (
                                    <>
                                        <Calendar className="w-5 h-5" />
                                        <span>Generate Study Plan</span>
                                    </>
                                )}
                            </button>
                        </form>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white rounded-xl shadow-lg border border-primary-100 p-6"
                    >
                        <h2 className="text-xl font-bold text-secondary-900 mb-4">Your Study Plan</h2>
                        {studyPlan ? (
                            <div className="space-y-4 max-h-[600px] overflow-y-auto">
                                <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
                                    <p className="text-sm text-secondary-700 whitespace-pre-wrap">
                                        {typeof studyPlan === 'string' ? studyPlan : JSON.stringify(studyPlan, null, 2)}
                                    </p>
                                </div>
                                <button
                                    onClick={() => {
                                        const planText = typeof studyPlan === 'string' ? studyPlan : JSON.stringify(studyPlan, null, 2);
                                        navigator.clipboard.writeText(planText);
                                        toast.success('Plan copied to clipboard!');
                                    }}
                                    className="w-full py-2 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors"
                                >
                                    Copy Plan
                                </button>
                            </div>
                        ) : (
                            <div className="h-64 flex flex-col items-center justify-center text-secondary-400">
                                <BookOpen className="w-16 h-16 mb-4" />
                                <p>Your personalized study plan will appear here</p>
                            </div>
                        )}
                    </motion.div>
                </div>
            )}

            {/* Adjust Plan Tab */}
            {activeTab === 'adjust' && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-xl shadow-lg border border-primary-100 p-8 max-w-2xl mx-auto"
                >
                    <h2 className="text-2xl font-bold text-secondary-900 mb-6">Adjust Your Study Plan</h2>
                    {studyPlan ? (
                        <form onSubmit={handleAdjustPlan} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-secondary-700 mb-2">
                                    Completed Hours
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    value={adjustmentData.completedHours}
                                    onChange={(e) => setAdjustmentData(prev => ({ ...prev, completedHours: e.target.value }))}
                                    className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-secondary-700 mb-2">
                                    Struggling Areas (Optional)
                                </label>
                                <textarea
                                    value={adjustmentData.strugglingAreas}
                                    onChange={(e) => setAdjustmentData(prev => ({ ...prev, strugglingAreas: e.target.value }))}
                                    placeholder="Which topics are you finding difficult?"
                                    className="w-full h-24 px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-secondary-700 mb-2">
                                    Reason for Adjustment (Optional)
                                </label>
                                <textarea
                                    value={adjustmentData.adjustmentReason}
                                    onChange={(e) => setAdjustmentData(prev => ({ ...prev, adjustmentReason: e.target.value }))}
                                    placeholder="Why do you need to adjust the plan?"
                                    className="w-full h-24 px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        <span>Adjusting...</span>
                                    </>
                                ) : (
                                    <>
                                        <Target className="w-5 h-5" />
                                        <span>Adjust Plan</span>
                                    </>
                                )}
                            </button>
                        </form>
                    ) : (
                        <div className="text-center py-12">
                            <Calendar className="w-16 h-16 text-secondary-300 mx-auto mb-4" />
                            <p className="text-secondary-600">Generate a study plan first to adjust it</p>
                        </div>
                    )}
                </motion.div>
            )}

            {/* Study Tips Tab */}
            {activeTab === 'tips' && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-xl shadow-lg border border-primary-100 p-6"
                >
                    <h2 className="text-2xl font-bold text-secondary-900 mb-6">Study Tips & Strategies</h2>
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
                        </div>
                    ) : tips.length > 0 ? (
                        <div className="grid md:grid-cols-2 gap-4">
                            {tips.map((tip, index) => (
                                <div
                                    key={index}
                                    className="p-4 bg-gradient-to-br from-indigo-50 to-primary-50 border border-indigo-200 rounded-lg"
                                >
                                    <div className="flex items-start space-x-3">
                                        <Lightbulb className="w-5 h-5 text-indigo-600 mt-1 flex-shrink-0" />
                                        <p className="text-secondary-700">{tip.tip || tip}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <Lightbulb className="w-16 h-16 text-secondary-300 mx-auto mb-4" />
                            <p className="text-secondary-600">No tips available yet</p>
                        </div>
                    )}
                </motion.div>
            )}
        </div>
    );
}
