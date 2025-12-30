'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Play, Loader2, Award, BarChart3, History, Users, CheckCircle, XCircle } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function QuizPage() {
    const [activeTab, setActiveTab] = useState('play');
    const [step, setStep] = useState('setup');
    const [topic, setTopic] = useState('');
    const [difficulty, setDifficulty] = useState('medium');
    const [questionCount, setQuestionCount] = useState(5);
    const [loading, setLoading] = useState(false);
    const [quiz, setQuiz] = useState(null);
    const [quizSession, setQuizSession] = useState(null);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [score, setScore] = useState(0);
    const [answers, setAnswers] = useState([]);
    const [leaderboard, setLeaderboard] = useState([]);
    const [history, setHistory] = useState([]);
    const [stats, setStats] = useState(null);

    useEffect(() => {
        if (activeTab === 'leaderboard') {
            fetchLeaderboard();
        } else if (activeTab === 'history') {
            fetchHistory();
        } else if (activeTab === 'stats') {
            fetchStats();
        }
    }, [activeTab]);

    const handleGenerate = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await api.post('/quiz/generate', {
                topic,
                questionCount,
                difficulty,
            });
            setQuiz(data.questions);
            setQuizSession(data.sessionId);
            setStep('quiz');
            toast.success('Quiz generated!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to generate quiz');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAnswer = async () => {
        if (!selectedAnswer) return;

        const isCorrect = selectedAnswer === quiz[currentQuestion].correctAnswer;
        if (isCorrect) {
            setScore(score + 1);
        }

        const answerData = {
            sessionId: quizSession,
            questionIndex: currentQuestion,
            answer: selectedAnswer,
            isCorrect
        };

        setAnswers([...answers, answerData]);

        // Submit answer to backend
        try {
            await api.post('/quiz/submit-answer', answerData);
        } catch (error) {
            console.error('Failed to submit answer:', error);
        }

        if (currentQuestion < quiz.length - 1) {
            setCurrentQuestion(currentQuestion + 1);
            setSelectedAnswer(null);
        } else {
            // Complete quiz
            try {
                await api.post('/quiz/complete', {
                    sessionId: quizSession,
                    score,
                    totalQuestions: quiz.length
                });
            } catch (error) {
                console.error('Failed to complete quiz:', error);
            }
            setStep('results');
        }
    };

    const fetchLeaderboard = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/quiz/leaderboard');
            setLeaderboard(data.leaderboard || []);
        } catch (error) {
            toast.error('Failed to fetch leaderboard');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/quiz/history');
            setHistory(data.history || []);
        } catch (error) {
            toast.error('Failed to fetch history');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/quiz/stats');
            setStats(data.stats || null);
        } catch (error) {
            toast.error('Failed to fetch stats');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const resetQuiz = () => {
        setStep('setup');
        setTopic('');
        setQuiz(null);
        setQuizSession(null);
        setCurrentQuestion(0);
        setSelectedAnswer(null);
        setScore(0);
        setAnswers([]);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-secondary-900">Interactive Quizzes</h1>
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-xl flex items-center justify-center">
                    <Trophy className="w-6 h-6 text-white" />
                </div>
            </div>

            {/* Tabs */}
            <div className="flex space-x-2 border-b border-primary-200">
                <button
                    onClick={() => { setActiveTab('play'); resetQuiz(); }}
                    className={`px-6 py-3 font-medium transition-colors flex items-center space-x-2 ${activeTab === 'play'
                            ? 'text-primary-600 border-b-2 border-primary-600'
                            : 'text-secondary-600 hover:text-secondary-900'
                        }`}
                >
                    <Play className="w-4 h-4" />
                    <span>Play Quiz</span>
                </button>
                <button
                    onClick={() => setActiveTab('leaderboard')}
                    className={`px-6 py-3 font-medium transition-colors flex items-center space-x-2 ${activeTab === 'leaderboard'
                            ? 'text-primary-600 border-b-2 border-primary-600'
                            : 'text-secondary-600 hover:text-secondary-900'
                        }`}
                >
                    <Users className="w-4 h-4" />
                    <span>Leaderboard</span>
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={`px-6 py-3 font-medium transition-colors flex items-center space-x-2 ${activeTab === 'history'
                            ? 'text-primary-600 border-b-2 border-primary-600'
                            : 'text-secondary-600 hover:text-secondary-900'
                        }`}
                >
                    <History className="w-4 h-4" />
                    <span>History</span>
                </button>
                <button
                    onClick={() => setActiveTab('stats')}
                    className={`px-6 py-3 font-medium transition-colors flex items-center space-x-2 ${activeTab === 'stats'
                            ? 'text-primary-600 border-b-2 border-primary-600'
                            : 'text-secondary-600 hover:text-secondary-900'
                        }`}
                >
                    <BarChart3 className="w-4 h-4" />
                    <span>Statistics</span>
                </button>
            </div>

            {/* Play Quiz Tab */}
            {activeTab === 'play' && (
                <>
                    {step === 'setup' && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white rounded-xl shadow-lg border border-primary-100 p-8 max-w-2xl mx-auto"
                        >
                            <h2 className="text-2xl font-bold text-secondary-900 mb-6">Create Your Quiz</h2>
                            <form onSubmit={handleGenerate} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-secondary-700 mb-2">
                                        Topic
                                    </label>
                                    <input
                                        type="text"
                                        value={topic}
                                        onChange={(e) => setTopic(e.target.value)}
                                        placeholder="e.g., Biology, Mathematics, History"
                                        className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-secondary-700 mb-2">
                                        Difficulty
                                    </label>
                                    <select
                                        value={difficulty}
                                        onChange={(e) => setDifficulty(e.target.value)}
                                        className="w-full px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                                    >
                                        <option value="easy">Easy</option>
                                        <option value="medium">Medium</option>
                                        <option value="hard">Hard</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-secondary-700 mb-2">
                                        Number of Questions: {questionCount}
                                    </label>
                                    <input
                                        type="range"
                                        min="3"
                                        max="10"
                                        value={questionCount}
                                        onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                                        className="w-full"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            <span>Generating Quiz...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Play className="w-5 h-5" />
                                            <span>Start Quiz</span>
                                        </>
                                    )}
                                </button>
                            </form>
                        </motion.div>
                    )}

                    {step === 'quiz' && quiz && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white rounded-xl shadow-lg border border-primary-100 p-8 max-w-3xl mx-auto"
                        >
                            <div className="mb-6">
                                <div className="flex justify-between items-center mb-4">
                                    <span className="text-sm font-medium text-secondary-600">
                                        Question {currentQuestion + 1} of {quiz.length}
                                    </span>
                                    <span className="text-sm font-medium text-primary-600">
                                        Score: {score}/{quiz.length}
                                    </span>
                                </div>
                                <div className="w-full bg-secondary-200 rounded-full h-2">
                                    <div
                                        className="bg-gradient-to-r from-yellow-500 to-yellow-600 h-2 rounded-full transition-all"
                                        style={{ width: `${((currentQuestion + 1) / quiz.length) * 100}%` }}
                                    />
                                </div>
                            </div>

                            <h3 className="text-xl font-bold text-secondary-900 mb-6">
                                {quiz[currentQuestion].question}
                            </h3>

                            <div className="space-y-3 mb-6">
                                {Object.entries(quiz[currentQuestion].options).map(([key, value]) => (
                                    <button
                                        key={key}
                                        onClick={() => setSelectedAnswer(key)}
                                        className={`w-full p-4 text-left rounded-lg border-2 transition-all ${selectedAnswer === key
                                                ? 'border-primary-500 bg-primary-50'
                                                : 'border-secondary-200 hover:border-primary-300 hover:bg-primary-50'
                                            }`}
                                    >
                                        <span className="font-medium">{key}.</span> {value}
                                    </button>
                                ))}
                            </div>

                            <button
                                onClick={handleAnswer}
                                disabled={!selectedAnswer}
                                className="w-full py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                            >
                                {currentQuestion < quiz.length - 1 ? 'Next Question' : 'Finish Quiz'}
                            </button>
                        </motion.div>
                    )}

                    {step === 'results' && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white rounded-xl shadow-lg border border-primary-100 p-8 max-w-2xl mx-auto text-center"
                        >
                            <Award className="w-20 h-20 text-yellow-500 mx-auto mb-4" />
                            <h2 className="text-3xl font-bold text-secondary-900 mb-2">Quiz Complete!</h2>
                            <p className="text-5xl font-bold text-primary-600 mb-6">
                                {score}/{quiz.length}
                            </p>
                            <p className="text-xl text-secondary-600 mb-8">
                                {score === quiz.length
                                    ? 'Perfect score! Outstanding! 🎉'
                                    : score >= quiz.length * 0.7
                                        ? 'Great job! Keep it up! 👏'
                                        : 'Good effort! Practice makes perfect! 💪'}
                            </p>
                            <button
                                onClick={resetQuiz}
                                className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
                            >
                                Take Another Quiz
                            </button>
                        </motion.div>
                    )}
                </>
            )}

            {/* Leaderboard Tab */}
            {activeTab === 'leaderboard' && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-xl shadow-lg border border-primary-100 p-6"
                >
                    <h2 className="text-2xl font-bold text-secondary-900 mb-6">Top Performers</h2>
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
                        </div>
                    ) : leaderboard.length > 0 ? (
                        <div className="space-y-3">
                            {leaderboard.map((entry, index) => (
                                <div
                                    key={index}
                                    className={`flex items-center justify-between p-4 rounded-lg ${index === 0 ? 'bg-gradient-to-r from-yellow-100 to-yellow-50 border-2 border-yellow-300' :
                                            index === 1 ? 'bg-gradient-to-r from-gray-100 to-gray-50 border-2 border-gray-300' :
                                                index === 2 ? 'bg-gradient-to-r from-orange-100 to-orange-50 border-2 border-orange-300' :
                                                    'bg-primary-50 border border-primary-100'
                                        }`}
                                >
                                    <div className="flex items-center space-x-4">
                                        <span className="text-2xl font-bold text-secondary-700">#{index + 1}</span>
                                        <div>
                                            <p className="font-semibold text-secondary-900">{entry.userName || entry.name}</p>
                                            <p className="text-sm text-secondary-600">{entry.totalQuizzes || 0} quizzes</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-bold text-primary-600">{entry.totalScore || entry.score}</p>
                                        <p className="text-sm text-secondary-600">points</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-center text-secondary-600 py-12">No leaderboard data yet. Be the first!</p>
                    )}
                </motion.div>
            )}

            {/* History Tab */}
            {activeTab === 'history' && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-xl shadow-lg border border-primary-100 p-6"
                >
                    <h2 className="text-2xl font-bold text-secondary-900 mb-6">Quiz History</h2>
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
                        </div>
                    ) : history.length > 0 ? (
                        <div className="space-y-4">
                            {history.map((quiz, index) => (
                                <div
                                    key={index}
                                    className="p-4 border border-primary-100 rounded-lg hover:shadow-md transition-shadow"
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="font-semibold text-secondary-900">{quiz.topic}</h3>
                                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${quiz.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                                                quiz.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                                                    'bg-red-100 text-red-700'
                                            }`}>
                                            {quiz.difficulty}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-secondary-600">
                                            {new Date(quiz.completedAt || quiz.createdAt).toLocaleDateString()}
                                        </span>
                                        <span className="font-semibold text-primary-600">
                                            Score: {quiz.score}/{quiz.totalQuestions}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-center text-secondary-600 py-12">No quiz history yet. Start your first quiz!</p>
                    )}
                </motion.div>
            )}

            {/* Statistics Tab */}
            {activeTab === 'stats' && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6"
                >
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
                        </div>
                    ) : stats ? (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="bg-white rounded-xl shadow-lg border border-primary-100 p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-secondary-600 text-sm font-medium">Total Quizzes</p>
                                            <p className="text-3xl font-bold text-primary-600 mt-1">
                                                {stats.totalQuizzes || 0}
                                            </p>
                                        </div>
                                        <Trophy className="w-12 h-12 text-yellow-500" />
                                    </div>
                                </div>

                                <div className="bg-white rounded-xl shadow-lg border border-primary-100 p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-secondary-600 text-sm font-medium">Average Score</p>
                                            <p className="text-3xl font-bold text-primary-600 mt-1">
                                                {stats.averageScore ? `${stats.averageScore.toFixed(1)}%` : '0%'}
                                            </p>
                                        </div>
                                        <BarChart3 className="w-12 h-12 text-blue-500" />
                                    </div>
                                </div>

                                <div className="bg-white rounded-xl shadow-lg border border-primary-100 p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-secondary-600 text-sm font-medium">Best Score</p>
                                            <p className="text-3xl font-bold text-primary-600 mt-1">
                                                {stats.bestScore || 0}
                                            </p>
                                        </div>
                                        <Award className="w-12 h-12 text-green-500" />
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl shadow-lg border border-primary-100 p-6">
                                <h3 className="text-xl font-bold text-secondary-900 mb-4">Performance by Difficulty</h3>
                                <div className="space-y-4">
                                    {['easy', 'medium', 'hard'].map((level) => (
                                        <div key={level}>
                                            <div className="flex justify-between mb-2">
                                                <span className="text-sm font-medium text-secondary-700 capitalize">{level}</span>
                                                <span className="text-sm font-medium text-primary-600">
                                                    {stats[`${level}Accuracy`] ? `${stats[`${level}Accuracy`].toFixed(1)}%` : '0%'}
                                                </span>
                                            </div>
                                            <div className="w-full bg-secondary-200 rounded-full h-2">
                                                <div
                                                    className={`h-2 rounded-full ${level === 'easy' ? 'bg-green-500' :
                                                            level === 'medium' ? 'bg-yellow-500' :
                                                                'bg-red-500'
                                                        }`}
                                                    style={{ width: `${stats[`${level}Accuracy`] || 0}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    ) : (
                        <p className="text-center text-secondary-600 py-12">No statistics available yet.</p>
                    )}
                </motion.div>
            )}
        </div>
    );
}
