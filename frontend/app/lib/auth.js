import Cookies from 'js-cookie';
import api from './api';

export const setToken = (token) => {
    Cookies.set('token', token, { expires: 7 }); // 7 days
};

export const getToken = () => {
    return Cookies.get('token');
};

export const removeToken = () => {
    Cookies.remove('token');
};

export const isAuthenticated = () => {
    return !!getToken();
};

export const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.token) {
        setToken(response.data.token);
    }
    return response.data;
};

export const register = async (name, email, password) => {
    const response = await api.post('/auth/register', { name, email, password });
    if (response.data.token) {
        setToken(response.data.token);
    }
    return response.data;
};

export const googleLogin = async (tokenId) => {
    const response = await api.post('/auth/google', { tokenId });
    if (response.data.token) {
        setToken(response.data.token);
    }
    return response.data;
};

export const logout = async () => {
    try {
        await api.post('/auth/logout');
    } catch (error) {
        console.error('Logout error:', error);
    } finally {
        removeToken();
    }
};

export const getCurrentUser = async () => {
    const response = await api.get('/auth/me');
    return response.data;
};
