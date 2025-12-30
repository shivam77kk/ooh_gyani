'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Newspaper, ExternalLink, Sparkles, Loader2 } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function NewsPage() {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [summarizing, setSummarizing] = useState(null);

    useEffect(() => {
        fetchNews();
    }, [page]);

    const fetchNews = async () => {
        setLoading(true);
        try {
            const { data } = await api.get(`/news?page=${page}&pageSize=9`);
            setArticles(data.data.articles);
        } catch (error) {
            toast.error('Failed to fetch news');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSummarize = async (article) => {
        setSummarizing(article.url);
        try {
            const { data } = await api.post('/news/summarize', {
                title: article.title,
                content: article.description || article.content,
                url: article.url,
            });
            toast.success('Summary generated!');
            alert(`Summary:\n\n${data.data.summary}`);
        } catch (error) {
            toast.error('Failed to summarize article');
            console.error(error);
        } finally {
            setSummarizing(null);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-secondary-900">Education News</h1>
                <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl flex items-center justify-center">
                    <Newspaper className="w-6 h-6 text-white" />
                </div>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-12 h-12 animate-spin text-primary-500" />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {articles.map((article, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            className="bg-white rounded-xl shadow-lg border border-primary-100 overflow-hidden hover:shadow-2xl transform hover:-translate-y-1 transition-all"
                        >
                            {article.urlToImage && (
                                <img
                                    src={article.urlToImage}
                                    alt={article.title}
                                    className="w-full h-48 object-cover"
                                    onError={(e) => {
                                        e.target.style.display = 'none';
                                    }}
                                />
                            )}
                            <div className="p-6">
                                <h3 className="text-lg font-bold text-secondary-900 mb-2 line-clamp-2">
                                    {article.title}
                                </h3>
                                <p className="text-secondary-600 text-sm mb-4 line-clamp-3">
                                    {article.description}
                                </p>
                                <div className="flex items-center space-x-2">
                                    <a
                                        href={article.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex-1 px-4 py-2 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors flex items-center justify-center space-x-2"
                                    >
                                        <ExternalLink className="w-4 h-4" />
                                        <span>Read</span>
                                    </a>
                                    <button
                                        onClick={() => handleSummarize(article)}
                                        disabled={summarizing === article.url}
                                        className="px-4 py-2 bg-purple-500 text-white rounded-lg font-medium hover:bg-purple-600 transition-colors disabled:opacity-50"
                                    >
                                        {summarizing === article.url ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Sparkles className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {!loading && articles.length > 0 && (
                <div className="flex justify-center space-x-4">
                    <button
                        onClick={() => setPage(Math.max(1, page - 1))}
                        disabled={page === 1}
                        className="px-6 py-2 bg-white border-2 border-primary-300 text-primary-600 rounded-lg font-medium hover:bg-primary-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Previous
                    </button>
                    <span className="px-6 py-2 bg-primary-100 text-primary-700 rounded-lg font-medium">
                        Page {page}
                    </span>
                    <button
                        onClick={() => setPage(page + 1)}
                        className="px-6 py-2 bg-white border-2 border-primary-300 text-primary-600 rounded-lg font-medium hover:bg-primary-50"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
}
