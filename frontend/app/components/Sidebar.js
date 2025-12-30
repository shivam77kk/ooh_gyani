'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
    LayoutDashboard,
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
    User
} from 'lucide-react';
import { motion } from 'framer-motion';

const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
    { icon: MessageSquare, label: 'AI Chatbot', href: '/dashboard/chatbot' },
    { icon: Newspaper, label: 'News', href: '/dashboard/news' },
    { icon: Trophy, label: 'Quizzes', href: '/dashboard/quiz' },
    { icon: FileText, label: 'Summarizer', href: '/dashboard/summarizer' },
    { icon: Users, label: 'Debate', href: '/dashboard/debate' },
    { icon: Calendar, label: 'Study Plan', href: '/dashboard/study-plan' },
    { icon: BookOpen, label: 'Notes', href: '/dashboard/notes' },
    { icon: TrendingUp, label: 'Streak', href: '/dashboard/streak' },
    { icon: Sparkles, label: 'Gamification', href: '/dashboard/gamification' },
    { icon: Heart, label: 'Mental Health', href: '/dashboard/mental-health' },
    { icon: User, label: 'Profile', href: '/dashboard/profile' },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <>
            {/* Desktop Sidebar */}
            <aside className="hidden lg:block fixed left-0 top-16 bottom-0 w-64 glass border-r border-primary-200 overflow-y-auto">
                <nav className="p-4 space-y-2">
                    {menuItems.map((item, index) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link key={item.href} href={item.href}>
                                <motion.div
                                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${isActive
                                            ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg'
                                            : 'text-secondary-700 hover:bg-primary-50'
                                        }`}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.3, delay: index * 0.05 }}
                                    whileHover={{ x: 5 }}
                                >
                                    <item.icon className="w-5 h-5" />
                                    <span className="font-medium">{item.label}</span>
                                </motion.div>
                            </Link>
                        );
                    })}
                </nav>
            </aside>

            {/* Mobile Bottom Navigation */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 glass border-t border-primary-200 z-40">
                <div className="flex justify-around items-center py-2 px-2">
                    {menuItems.slice(0, 5).map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link key={item.href} href={item.href}>
                                <div
                                    className={`flex flex-col items-center p-2 rounded-lg ${isActive ? 'text-primary-600' : 'text-secondary-600'
                                        }`}
                                >
                                    <item.icon className="w-6 h-6" />
                                    <span className="text-xs mt-1">{item.label.split(' ')[0]}</span>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </>
    );
}
