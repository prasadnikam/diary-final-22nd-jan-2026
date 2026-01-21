import React, { createContext, useState, useContext, useEffect } from 'react';
import { User } from '../types';
import { getCurrentUser, loginUser, registerUser, logoutUser, completeOnboarding } from '../services/auth';
import { setApiKey } from '../services/geminiService';
import { ensureSocrates } from '../services/engagementService';
import { ActivityIndicator, View } from 'react-native';

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    login: (u: string, p: string) => Promise<{ success: boolean; error?: string }>;
    register: (u: string, p: string) => Promise<{ success: boolean; error?: string }>;
    logout: () => Promise<void>;
    finishOnboarding: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    isLoading: true,
    login: async () => ({ success: false }),
    register: async () => ({ success: false }),
    logout: async () => { },
    finishOnboarding: async () => { },
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        try {
            const currentUser = await getCurrentUser();
            setUser(currentUser);
            if (currentUser?.geminiApiKey) {
                setApiKey(currentUser.geminiApiKey);
            }
            if (currentUser) {
                await ensureSocrates(currentUser.id);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (u: string, p: string) => {
        setIsLoading(true);
        const res = await loginUser(u, p);
        if (res.success && res.user) {
            setUser(res.user);
            if (res.user.geminiApiKey) {
                setApiKey(res.user.geminiApiKey);
            }
            await ensureSocrates(res.user.id);
        }
        setIsLoading(false);
        return res;
    };

    const register = async (u: string, p: string) => {
        setIsLoading(true);
        const res = await registerUser(u, p);
        if (res.success && res.user) {
            const loginRes = await loginUser(u, p);
            if (loginRes.success && loginRes.user) {
                setUser(loginRes.user);
                // No key yet for new user, but good strictly
            }
        }
        setIsLoading(false);
        return res;
    };

    const logout = async () => {
        await logoutUser();
        setUser(null);
        setApiKey(null);
    };

    const finishOnboarding = async () => {
        if (user) {
            await completeOnboarding(user.id);
            setUser({ ...user, isOnboardingFinished: true });
        }
    };

    return (
        <AuthContext.Provider value={{ user, isLoading, login, register, logout, finishOnboarding }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
