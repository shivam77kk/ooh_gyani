'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Play, Loader2, MessageSquare, Award, Lightbulb, TrendingUp } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function DebatePage() {
    const [step, setStep] = useState('setup');
    const [topic, setTopic] = useState('');
    const [position, setPosition] = useState('for');
    const [difficulty, setDifficulty] = useState('medium');
    const [loading, setLoading] = useState(false);
    const [debate, setDebate] = useState(null);
    const [debateId, setDebateId] = useState(null);
    const [currentArgument, setCurrentArgument] = useState('');
    const [messages, setMessages] = useState([]);
    const [coaching, setCoaching] = useState(null);
    const [result, setResult] = useState(null);

    const handleStartDebate = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await api.post('/debates/start', {
                topic,
                position,
                difficulty,
            });
            setDebate(data.debate || data);
            setDebateId(data.debate?._id || data.debateId || data._id);

            // Add AI's opening argument
            if (data.aiArgument || data.debate?.aiArgument) {
                setMessages([{
                    type: 'ai',
                    text: data.aiArgument || data.debate.aiArgument,
                    timestamp: new Date()
                }]);
            }

            setStep('debate');
            toast.success('Debate started!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to start debate');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitArgument = async (e) => {
        e.preventDefault();
        if (!currentArgument.trim()) return;

        const userMessage = {
            type: 'user',
            text: currentArgument,
            timestamp: new Date()
        };
        setMessages([...messages, userMessage]);
        setCurrentArgument('');
        setLoading(true);

        try {
            const { data } = await api.post(`/debates/${debateId}/turn`, {
                argument: currentArgument,
            });

            const aiMessage = {
                type: 'ai',
                text: data.aiResponse || data.response,
                timestamp: new Date()
            };
            setMessages([...messages, userMessage, aiMessage]);

            // Check if debate is complete
            if (data.isComplete || messages.length >= 8) {
                setTimeout(() => fetchDebateResult(), 1000);
            }
        } catch (error) {
            toast.error('Failed to submit argument');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleGetCoaching = async () => {
        if (!currentArgument.trim()) {
            toast.error('Type your argument first to get coaching');
            return;
        }

        setLoading(true);
        try {
            const { data } = await api.post(`/debates/${debateId}/coach`, {
                text: currentArgument,
            });
            setCoaching(data.coaching || data.suggestions);
            toast.success('Coaching received!');
        } catch (error) {
            toast.error('Failed to get coaching');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchDebateResult = async () => {
        setLoading(true);
        try {
            const { data } = await api.get(`/debates/${debateId}/result`);
            setResult(data.result || data);
            setStep('results');
        } catch (error) {
            toast.error('Failed to fetch results');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const resetDebate = () => {
        setStep('setup');
        setTopic('');
        setPosition('for');
        setDebate(null);
        setDebateId(null);
        setCurrentArgument('');
        setMessages([]);
        setCoaching(null);
        setResult(null);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-secondary-900">Debate Practice</h1>
                <div className="w-12 h-12 bg-gradient-to-br from-red-400 to-red-600 rounded-xl flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                </div>
            </div>

            {/* Setup Step */}
            {step === 'setup' && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-xl shadow-lg border border-primary-100 p-8 max-w-2xl mx-auto"
                >
                    <h2 className="text-2xl font-bold text-secondary-900 mb-6">Start a Debate</h2>
                    <form onSubmit={handleStartDebate} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-secondary-700 mb-2">
                                Debate Topic
                            </label>
                            <input
                                type="text"
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                placeholder="e.g., Should homework be banned?"
                                className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-secondary-700 mb-2">
                                Your Position
                            </label>
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    type="button"
                                    onClick={() => setPosition('for')}
                                    className={`p-4 rounded-lg border-2 transition-all ${position === 'for'
                                            ? 'border-green-500 bg-green-50'
                                            : 'border-secondary-200 hover:border-green-300'
                                        }`}
                                >
                                    <p className="font-semibold text-secondary-900">For</p>
                                    <p className="text-sm text-secondary-600">Support the topic</p>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPosition('against')}
                                    className={`p-4 rounded-lg border-2 transition-all ${position === 'against'
                                            ? 'border-red-500 bg-red-50'
                                            : 'border-secondary-200 hover:border-red-300'
                                        }`}
                                >
                                    <p className="font-semibold text-secondary-900">Against</p>
                                    <p className="text-sm text-secondary-600">Oppose the topic</p>
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-secondary-700 mb-2">
                                Difficulty Level
                            </label>
                            <select
                                value={difficulty}
                                onChange={(e) => setDifficulty(e.target.value)}
                                className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                            >
                                <option value="easy">Easy - Beginner friendly</option>
                                <option value="medium">Medium - Moderate challenge</option>
                                <option value="hard">Hard - Advanced arguments</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span>Starting Debate...</span>
                                </>
                            ) : (
                                <>
                                    <Play className="w-5 h-5" />
                                    <span>Start Debate</span>
                                </>
                            )}
                        </button>
                    </form>
                </motion.div>
            )}

            {/* Debate Step */}
            {step === 'debate' && (
                <div className="grid lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-4">
                        {/* Debate Info */}
                        <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-xl p-6 text-white">
                            <h2 className="text-2xl font-bold mb-2">{topic}</h2>
                            <div className="flex items-center space-x-4 text-sm">
                                <span className="px-3 py-1 bg-white/20 rounded-full">
                                    Position: {position === 'for' ? 'For' : 'Against'}
                                </span>
                                <span className="px-3 py-1 bg-white/20 rounded-full capitalize">
                                    {difficulty}
                                </span>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="bg-white rounded-xl shadow-lg border border-primary-100 p-6">
                            <div className="space-y-4 max-h-96 overflow-y-auto mb-4">
                                <AnimatePresence>
                                    {messages.map((msg, idx) => (
                                        <motion.div
                                            key={idx}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                                        >
                                            <div
                                                className={`max-w-[80%] p-4 rounded-lg ${msg.type === 'user'
                                                        ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white'
                                                        : 'bg-red-50 text-secondary-900 border border-red-200'
                                                    }`}
                                            >
                                                <p className="text-sm font-medium mb-1">
                                                    {msg.type === 'user' ? 'You' : 'AI Opponent'}
                                                </p>
                                                <p className="whitespace-pre-wrap">{msg.text}</p>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>

                            <form onSubmit={handleSubmitArgument} className="space-y-3">
                                <textarea
                                    value={currentArgument}
                                    onChange={(e) => setCurrentArgument(e.target.value)}
                                    placeholder="Type your argument here..."
                                    className="w-full h-24 px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none"
                                    disabled={loading}
                                />
                                <div className="flex space-x-2">
                                    <button
                                        type="button"
                                        onClick={handleGetCoaching}
                                        disabled={loading || !currentArgument.trim()}
                                        className="px-4 py-2 bg-yellow-500 text-white rounded-lg font-medium hover:bg-yellow-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                                    >
                                        <Lightbulb className="w-4 h-4" />
                                        <span>Get Coaching</span>
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading || !currentArgument.trim()}
                                        className="flex-1 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg font-medium shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                                    >
                                        {loading ? (
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <>
                                                <MessageSquare className="w-4 h-4" />
                                                <span>Submit Argument</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>

                        <button
                            onClick={fetchDebateResult}
                            disabled={loading || messages.length < 4}
                            className="w-full py-3 bg-secondary-700 text-white rounded-lg font-semibold hover:bg-secondary-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            End Debate & View Results
                        </button>
                    </div>

                    {/* Coaching Panel */}
                    <div className="bg-white rounded-xl shadow-lg border border-primary-100 p-6">
                        <h3 className="text-lg font-bold text-secondary-900 mb-4 flex items-center">
                            <Lightbulb className="w-5 h-5 mr-2 text-yellow-500" />
                            Real-time Coaching
                        </h3>
                        {coaching ? (
                            <div className="space-y-3">
                                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                                    <p className="text-sm text-secondary-700 whitespace-pre-wrap">{coaching}</p>
                                </div>
                                <button
                                    onClick={() => setCoaching(null)}
                                    className="text-sm text-secondary-600 hover:text-secondary-900"
                                >
                                    Clear
                                </button>
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <Lightbulb className="w-12 h-12 text-secondary-300 mx-auto mb-3" />
                                <p className="text-sm text-secondary-600">
                                    Type your argument and click "Get Coaching" for AI suggestions
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Results Step */}
            {step === 'results' && result && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white rounded-xl shadow-lg border border-primary-100 p-8 max-w-3xl mx-auto"
                >
                    <div className="text-center mb-8">
                        <Award className="w-20 h-20 text-yellow-500 mx-auto mb-4" />
                        <h2 className="text-3xl font-bold text-secondary-900 mb-2">Debate Complete!</h2>
                        <p className="text-xl text-secondary-600">Here's your performance analysis</p>
                    </div>

                    <div className="space-y-6">
                        {/* Overall Score */}
                        <div className="p-6 bg-gradient-to-r from-primary-50 to-primary-100 rounded-xl border border-primary-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-secondary-600">Overall Score</p>
                                    <p className="text-4xl font-bold text-primary-600 mt-1">
                                        {result.score || result.overallScore || 'N/A'}/100
                                    </p>
                                </div>
                                <TrendingUp className="w-16 h-16 text-primary-500" />
                            </div>
                        </div>

                        {/* Strengths & Weaknesses */}
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                                <h3 className="font-semibold text-green-900 mb-2">Strengths</h3>
                                <ul className="space-y-1 text-sm text-green-800">
                                    {result.strengths?.map((strength, idx) => (
                                        <li key={idx}>• {strength}</li>
                                    )) || <li>• Good argumentation</li>}
                                </ul>
                            </div>
                            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                                <h3 className="font-semibold text-red-900 mb-2">Areas to Improve</h3>
                                <ul className="space-y-1 text-sm text-red-800">
                                    {result.weaknesses?.map((weakness, idx) => (
                                        <li key={idx}>• {weakness}</li>
                                    )) || <li>• Keep practicing</li>}
                                </ul>
                            </div>
                        </div>

                        {/* Feedback */}
                        {result.feedback && (
                            <div className="p-4 bg-primary-50 border border-primary-200 rounded-lg">
                                <h3 className="font-semibold text-secondary-900 mb-2">Detailed Feedback</h3>
                                <p className="text-sm text-secondary-700 whitespace-pre-wrap">{result.feedback}</p>
                            </div>
                        )}

                        <button
                            onClick={resetDebate}
                            className="w-full py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all"
                        >
                            Start New Debate
                        </button>
                    </div>
                </motion.div>
            )}
        </div>
    );
}
