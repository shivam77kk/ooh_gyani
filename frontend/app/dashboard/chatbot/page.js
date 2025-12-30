'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Send, Loader2, BookOpen, Lightbulb } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function ChatbotPage() {
    const [activeTab, setActiveTab] = useState('ask');
    const [question, setQuestion] = useState('');
    const [topic, setTopic] = useState('');
    const [level, setLevel] = useState('intermediate');
    const [loading, setLoading] = useState(false);
    const [response, setResponse] = useState(null);
    const [messages, setMessages] = useState([]);

    const handleAsk = async (e) => {
        e.preventDefault();
        if (!question.trim()) return;

        setLoading(true);
        const userMessage = { type: 'user', text: question };
        setMessages([...messages, userMessage]);

        try {
            const { data } = await api.post('/chatbot/ask', { question });
            const aiMessage = { type: 'ai', text: data.answer };
            setMessages([...messages, userMessage, aiMessage]);
            setQuestion('');
            toast.success('Response received!');
        } catch (error) {
            toast.error('Failed to get response');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleExplain = async (e) => {
        e.preventDefault();
        if (!topic.trim()) return;

        setLoading(true);
        try {
            const { data } = await api.post('/chatbot/explain', { topic, level });
            setResponse(data.explanation);
            toast.success('Explanation generated!');
        } catch (error) {
            toast.error('Failed to generate explanation');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-secondary-900">AI Chatbot</h1>
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center">
                    <MessageSquare className="w-6 h-6 text-white" />
                </div>
            </div>

            {/* Tabs */}
            <div className="flex space-x-2 border-b border-primary-200">
                <button
                    onClick={() => setActiveTab('ask')}
                    className={`px-6 py-3 font-medium transition-colors ${activeTab === 'ask'
                            ? 'text-primary-600 border-b-2 border-primary-600'
                            : 'text-secondary-600 hover:text-secondary-900'
                        }`}
                >
                    Ask Question
                </button>
                <button
                    onClick={() => setActiveTab('explain')}
                    className={`px-6 py-3 font-medium transition-colors ${activeTab === 'explain'
                            ? 'text-primary-600 border-b-2 border-primary-600'
                            : 'text-secondary-600 hover:text-secondary-900'
                        }`}
                >
                    Explain Topic
                </button>
            </div>

            {/* Ask Tab */}
            {activeTab === 'ask' && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                >
                    <div className="bg-white rounded-xl shadow-lg border border-primary-100 p-6 min-h-[400px] max-h-[500px] overflow-y-auto">
                        {messages.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-center">
                                <MessageSquare className="w-16 h-16 text-primary-300 mb-4" />
                                <p className="text-secondary-600">Ask me anything about your studies!</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {messages.map((msg, idx) => (
                                    <div
                                        key={idx}
                                        className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div
                                            className={`max-w-[80%] p-4 rounded-lg ${msg.type === 'user'
                                                    ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white'
                                                    : 'bg-primary-50 text-secondary-900'
                                                }`}
                                        >
                                            <p className="whitespace-pre-wrap">{msg.text}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <form onSubmit={handleAsk} className="flex space-x-2">
                        <input
                            type="text"
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            placeholder="Type your question here..."
                            className="flex-1 px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                            disabled={loading}
                        />
                        <button
                            type="submit"
                            disabled={loading || !question.trim()}
                            className="px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg font-medium shadow-lg hover:shadow-xl transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center space-x-2"
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <Send className="w-5 h-5" />
                            )}
                        </button>
                    </form>
                </motion.div>
            )}

            {/* Explain Tab */}
            {activeTab === 'explain' && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                >
                    <form onSubmit={handleExplain} className="bg-white rounded-xl shadow-lg border border-primary-100 p-6 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-secondary-700 mb-2">
                                Topic to Explain
                            </label>
                            <input
                                type="text"
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                placeholder="e.g., Photosynthesis, Calculus, World War II"
                                className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-secondary-700 mb-2">
                                Difficulty Level
                            </label>
                            <select
                                value={level}
                                onChange={(e) => setLevel(e.target.value)}
                                className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                            >
                                <option value="beginner">Beginner</option>
                                <option value="intermediate">Intermediate</option>
                                <option value="advanced">Advanced</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span>Generating...</span>
                                </>
                            ) : (
                                <>
                                    <Lightbulb className="w-5 h-5" />
                                    <span>Explain Topic</span>
                                </>
                            )}
                        </button>
                    </form>

                    {response && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white rounded-xl shadow-lg border border-primary-100 p-6"
                        >
                            <h3 className="text-xl font-bold text-secondary-900 mb-4 flex items-center">
                                <BookOpen className="w-6 h-6 mr-2 text-primary-600" />
                                Explanation
                            </h3>
                            <div className="prose max-w-none">
                                <p className="text-secondary-700 whitespace-pre-wrap">{response}</p>
                            </div>
                        </motion.div>
                    )}
                </motion.div>
            )}
        </div>
    );
}
