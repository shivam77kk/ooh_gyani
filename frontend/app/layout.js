import './globals.css';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/contexts/AuthContext';
import { GoogleOAuthProvider } from '@react-oauth/google';

export const metadata = {
    title: 'Ooh-gyani - AI-Powered Learning Platform',
    description: 'Your intelligent study companion with AI chatbot, news, quizzes, and more',
    keywords: 'education, learning, AI, study, quiz, news, chatbot',
};

export default function RootLayout({ children }) {
    const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

    return (
        <html lang="en">
            <body>
                <GoogleOAuthProvider clientId={googleClientId}>
                    <AuthProvider>
                        {children}
                        <Toaster
                            position="top-right"
                            toastOptions={{
                                duration: 4000,
                                style: {
                                    background: '#ffffff',
                                    color: '#0f172a',
                                    border: '1px solid #bae6fd',
                                    borderRadius: '8px',
                                    boxShadow: '0 4px 12px rgba(14, 165, 233, 0.15)',
                                },
                                success: {
                                    iconTheme: {
                                        primary: '#0ea5e9',
                                        secondary: '#ffffff',
                                    },
                                },
                                error: {
                                    iconTheme: {
                                        primary: '#ef4444',
                                        secondary: '#ffffff',
                                    },
                                },
                            }}
                        />
                    </AuthProvider>
                </GoogleOAuthProvider>
            </body>
        </html>
    );
}
