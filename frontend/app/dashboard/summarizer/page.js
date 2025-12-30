'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Upload, Loader2, Save, History, BookOpen, X } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function SummarizerPage() {
    const [activeTab, setActiveTab] = useState('text');
    const [text, setText] = useState('');
    const [summaryType, setSummaryType] = useState('brief');
    const [loading, setLoading] = useState(false);
    const [summary, setSummary] = useState(null);
    const [pdfFile, setPdfFile] = useState(null);
    const [history, setHistory] = useState([]);
    const [templates, setTemplates] = useState([]);
    const [dragActive, setDragActive] = useState(false);

    useEffect(() => {
        if (activeTab === 'history') {
            fetchHistory();
        } else if (activeTab === 'text') {
            fetchTemplates();
        }
    }, [activeTab]);

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/summarizer/history');
            setHistory(data.history || []);
        } catch (error) {
            toast.error('Failed to fetch history');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchTemplates = async () => {
        try {
            const { data } = await api.get('/summarizer/templates');
            setTemplates(data.templates || []);
        } catch (error) {
            console.error('Failed to fetch templates:', error);
        }
    };

    const handleSummarizeText = async (e) => {
        e.preventDefault();
        if (!text.trim()) return;

        setLoading(true);
        try {
            const { data } = await api.post('/summarizer/text', {
                text,
                summaryType,
            });
            setSummary(data.summary || data.data?.summary);
            toast.success('Summary generated!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to generate summary');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSummarizePDF = async (e) => {
        e.preventDefault();
        if (!pdfFile) {
            toast.error('Please select a PDF file');
            return;
        }

        setLoading(true);
        const formData = new FormData();
        formData.append('pdf', pdfFile);
        formData.append('summaryType', summaryType);

        try {
            const { data } = await api.post('/summarizer/pdf', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            setSummary(data.summary || data.data?.summary);
            toast.success('PDF summarized successfully!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to summarize PDF');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveAsNote = async () => {
        if (!summary) return;

        try {
            await api.post('/summarizer/save-note', {
                summary,
                originalText: text,
                summaryType,
            });
            toast.success('Summary saved as note!');
        } catch (error) {
            toast.error('Failed to save as note');
            console.error(error);
        }
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            if (file.type === 'application/pdf') {
                setPdfFile(file);
                toast.success('PDF file loaded!');
            } else {
                toast.error('Please upload a PDF file');
            }
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (file.type === 'application/pdf') {
                setPdfFile(file);
                toast.success('PDF file loaded!');
            } else {
                toast.error('Please upload a PDF file');
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-secondary-900">Smart Summarizer</h1>
                <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-xl flex items-center justify-center">
                    <FileText className="w-6 h-6 text-white" />
                </div>
            </div>

            {/* Tabs */}
            <div className="flex space-x-2 border-b border-primary-200">
                <button
                    onClick={() => { setActiveTab('text'); setSummary(null); }}
                    className={`px-6 py-3 font-medium transition-colors flex items-center space-x-2 ${activeTab === 'text'
                            ? 'text-primary-600 border-b-2 border-primary-600'
                            : 'text-secondary-600 hover:text-secondary-900'
                        }`}
                >
                    <FileText className="w-4 h-4" />
                    <span>Text</span>
                </button>
                <button
                    onClick={() => { setActiveTab('pdf'); setSummary(null); }}
                    className={`px-6 py-3 font-medium transition-colors flex items-center space-x-2 ${activeTab === 'pdf'
                            ? 'text-primary-600 border-b-2 border-primary-600'
                            : 'text-secondary-600 hover:text-secondary-900'
                        }`}
                >
                    <Upload className="w-4 h-4" />
                    <span>PDF Upload</span>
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
            </div>

            {/* Text Summarization Tab */}
            {activeTab === 'text' && (
                <div className="grid lg:grid-cols-2 gap-6">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white rounded-xl shadow-lg border border-primary-100 p-6"
                    >
                        <h2 className="text-xl font-bold text-secondary-900 mb-4">Input Text</h2>
                        <form onSubmit={handleSummarizeText} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-secondary-700 mb-2">
                                    Summary Type
                                </label>
                                <select
                                    value={summaryType}
                                    onChange={(e) => setSummaryType(e.target.value)}
                                    className="w-full px-4 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                                >
                                    <option value="brief">Brief</option>
                                    <option value="detailed">Detailed</option>
                                    <option value="bullet">Bullet Points</option>
                                </select>
                            </div>

                            {templates.length > 0 && (
                                <div>
                                    <label className="block text-sm font-medium text-secondary-700 mb-2">
                                        Quick Templates
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                        {templates.map((template, index) => (
                                            <button
                                                key={index}
                                                type="button"
                                                onClick={() => setText(template.text)}
                                                className="px-3 py-1 text-sm bg-primary-100 text-primary-700 rounded-lg hover:bg-primary-200 transition-colors"
                                            >
                                                {template.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-secondary-700 mb-2">
                                    Text to Summarize
                                </label>
                                <textarea
                                    value={text}
                                    onChange={(e) => setText(e.target.value)}
                                    placeholder="Paste your text here..."
                                    className="w-full h-64 px-4 py-3 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        <span>Summarizing...</span>
                                    </>
                                ) : (
                                    <>
                                        <FileText className="w-5 h-5" />
                                        <span>Generate Summary</span>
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
                        <h2 className="text-xl font-bold text-secondary-900 mb-4">Summary</h2>
                        {summary ? (
                            <div className="space-y-4">
                                <div className="p-4 bg-primary-50 rounded-lg border border-primary-200 max-h-96 overflow-y-auto">
                                    <p className="text-secondary-700 whitespace-pre-wrap">{summary}</p>
                                </div>
                                <div className="flex space-x-2">
                                    <button
                                        onClick={() => {
                                            navigator.clipboard.writeText(summary);
                                            toast.success('Summary copied to clipboard!');
                                        }}
                                        className="flex-1 py-2 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors flex items-center justify-center space-x-2"
                                    >
                                        <Save className="w-4 h-4" />
                                        <span>Copy</span>
                                    </button>
                                    <button
                                        onClick={handleSaveAsNote}
                                        className="flex-1 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors flex items-center justify-center space-x-2"
                                    >
                                        <BookOpen className="w-4 h-4" />
                                        <span>Save as Note</span>
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="h-64 flex items-center justify-center text-secondary-400">
                                <p>Your summary will appear here</p>
                            </div>
                        )}
                    </motion.div>
                </div>
            )}

            {/* PDF Upload Tab */}
            {activeTab === 'pdf' && (
                <div className="grid lg:grid-cols-2 gap-6">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white rounded-xl shadow-lg border border-primary-100 p-6"
                    >
                        <h2 className="text-xl font-bold text-secondary-900 mb-4">Upload PDF</h2>
                        <form onSubmit={handleSummarizePDF} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-secondary-700 mb-2">
                                    Summary Type
                                </label>
                                <select
                                    value={summaryType}
                                    onChange={(e) => setSummaryType(e.target.value)}
                                    className="w-full px-4 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                                >
                                    <option value="brief">Brief</option>
                                    <option value="detailed">Detailed</option>
                                    <option value="bullet">Bullet Points</option>
                                </select>
                            </div>

                            <div
                                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${dragActive
                                        ? 'border-primary-500 bg-primary-50'
                                        : 'border-secondary-300 hover:border-primary-400'
                                    }`}
                                onDragEnter={handleDrag}
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                                onDrop={handleDrop}
                            >
                                <Upload className="w-12 h-12 text-secondary-400 mx-auto mb-4" />
                                {pdfFile ? (
                                    <div className="space-y-2">
                                        <p className="text-secondary-700 font-medium">{pdfFile.name}</p>
                                        <p className="text-sm text-secondary-500">
                                            {(pdfFile.size / 1024 / 1024).toFixed(2)} MB
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setPdfFile(null)}
                                            className="text-red-500 hover:text-red-600 text-sm font-medium"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <p className="text-secondary-700 mb-2">
                                            Drag and drop your PDF here, or
                                        </p>
                                        <label className="inline-block px-4 py-2 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 cursor-pointer transition-colors">
                                            Browse Files
                                            <input
                                                type="file"
                                                accept=".pdf"
                                                onChange={handleFileChange}
                                                className="hidden"
                                            />
                                        </label>
                                    </>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={loading || !pdfFile}
                                className="w-full py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        <span>Summarizing PDF...</span>
                                    </>
                                ) : (
                                    <>
                                        <FileText className="w-5 h-5" />
                                        <span>Summarize PDF</span>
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
                        <h2 className="text-xl font-bold text-secondary-900 mb-4">Summary</h2>
                        {summary ? (
                            <div className="space-y-4">
                                <div className="p-4 bg-primary-50 rounded-lg border border-primary-200 max-h-96 overflow-y-auto">
                                    <p className="text-secondary-700 whitespace-pre-wrap">{summary}</p>
                                </div>
                                <div className="flex space-x-2">
                                    <button
                                        onClick={() => {
                                            navigator.clipboard.writeText(summary);
                                            toast.success('Summary copied to clipboard!');
                                        }}
                                        className="flex-1 py-2 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors flex items-center justify-center space-x-2"
                                    >
                                        <Save className="w-4 h-4" />
                                        <span>Copy</span>
                                    </button>
                                    <button
                                        onClick={handleSaveAsNote}
                                        className="flex-1 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors flex items-center justify-center space-x-2"
                                    >
                                        <BookOpen className="w-4 h-4" />
                                        <span>Save as Note</span>
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="h-64 flex items-center justify-center text-secondary-400">
                                <p>Your PDF summary will appear here</p>
                            </div>
                        )}
                    </motion.div>
                </div>
            )}

            {/* History Tab */}
            {activeTab === 'history' && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-xl shadow-lg border border-primary-100 p-6"
                >
                    <h2 className="text-2xl font-bold text-secondary-900 mb-6">Summarization History</h2>
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
                        </div>
                    ) : history.length > 0 ? (
                        <div className="space-y-4">
                            {history.map((item, index) => (
                                <div
                                    key={index}
                                    className="p-4 border border-primary-100 rounded-lg hover:shadow-md transition-shadow"
                                >
                                    <div className="flex items-start justify-between mb-2">
                                        <div className="flex-1">
                                            <p className="text-sm text-secondary-600 mb-1">
                                                {new Date(item.createdAt).toLocaleString()}
                                            </p>
                                            <p className="text-secondary-700 line-clamp-2">
                                                {item.originalText?.substring(0, 100)}...
                                            </p>
                                        </div>
                                        <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium ml-2">
                                            {item.summaryType}
                                        </span>
                                    </div>
                                    <div className="mt-3 p-3 bg-primary-50 rounded-lg">
                                        <p className="text-sm text-secondary-700 line-clamp-3">{item.summary}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-center text-secondary-600 py-12">No summarization history yet.</p>
                    )}
                </motion.div>
            )}
        </div>
    );
}
