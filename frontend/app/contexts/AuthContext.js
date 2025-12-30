'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { getCurrentUser, isAuthenticated, logout as authLogout } from '@/lib/auth';
import { useRouter } from 'next/navigation';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        if (isAuthenticated()) {
            try {
                const data = await getCurrentUser();
                setUser(data.user);
            } catch (error) {
                console.error('Failed to load user:', error);
                setUser(null);
            }
        }
        setLoading(false);
    };

    const login = (userData, token) => {
        setUser(userData);
    };

    const logout = async () => {
        await authLogout();
        setUser(null);
        router.push('/auth/login');
    };

    const value = {
        user,
        loading,
        login,
        logout,
        isAuthenticated: !!user,
        refreshUser: loadUser,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
