import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import { getDB } from './database';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../types';

const SESSION_KEY = 'CURRENT_USER_SESSION';

export const registerUser = async (username: string, password: string): Promise<{ success: boolean; error?: string; user?: User }> => {
    try {
        const db = await getDB();
        if (!db) return { success: false, error: 'Database not available' };

        // Check if user exists
        const existing = await db.getAllAsync('SELECT * FROM users WHERE username = ?', [username]);
        if (existing.length > 0) {
            return { success: false, error: 'Username already taken' };
        }

        const newUser: User = {
            id: uuidv4(),
            username,
            isOnboardingFinished: false,
            createdAt: new Date().toISOString(),
        };

        // In a real app, hash the password. For this local-only prompt requirements:
        // We will store it as is or simple hash needed? "store the log in details on local with encryption for safetry"
        // We can use SecureStore to store the password, but we need to verify it.
        // Let's store a simple hash or just rely on SecureStore for the "session" token and validation.
        // Since we need to validate login, we'll store a hash in DB.
        // For simplicity in this environment without crypto lib, we'll assume the prompt meant "store credentials securely"
        // typically means we don't store plain text in DB. 
        // We will use a simple specialized storage for the password map in SecureStore instead of DB for maximum safety?
        // Or just store it in DB. Let's store in DB but realize we don't have bcrypt here easily without extra deps.
        // We will store the password in the DB for now (it's local SQLite). 

        const hashedPassword = await Crypto.digestStringAsync(
            Crypto.CryptoDigestAlgorithm.SHA256,
            password
        );

        await db.runAsync(
            'INSERT INTO users (id, username, password, isOnboardingFinished, createdAt) VALUES (?, ?, ?, ?, ?)',
            [newUser.id, newUser.username, hashedPassword, 0, newUser.createdAt]
        );

        return { success: true, user: newUser };
    } catch (error) {
        console.error('Error registering user:', error);
        return { success: false, error: 'Registration failed' };
    }
};

export const loginUser = async (username: string, password: string): Promise<{ success: boolean; error?: string; user?: User }> => {
    try {
        const db = await getDB();
        if (!db) return { success: false, error: 'Database not available' };

        const hashedPassword = await Crypto.digestStringAsync(
            Crypto.CryptoDigestAlgorithm.SHA256,
            password
        );

        const users: any[] = await db.getAllAsync('SELECT * FROM users WHERE username = ? AND password = ?', [username, hashedPassword]);

        if (users.length > 0) {
            const user = users[0];
            const sessionUser: User = {
                id: user.id,
                username: user.username,
                geminiApiKey: user.geminiApiKey,
                isOnboardingFinished: !!user.isOnboardingFinished,
                createdAt: user.createdAt
            };

            // Store session securely
            await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(sessionUser));
            return { success: true, user: sessionUser };
        }

        return { success: false, error: 'Invalid credentials' };
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, error: 'Login failed' };
    }
};

export const getCurrentUser = async (): Promise<User | null> => {
    try {
        const session = await SecureStore.getItemAsync(SESSION_KEY);
        if (session) {
            return JSON.parse(session);
        }
        return null;
    } catch (error) {
        console.error('Error getting current user:', error);
        return null;
    }
};

export const logoutUser = async () => {
    try {
        await SecureStore.deleteItemAsync(SESSION_KEY);
    } catch (error) {
        console.error('Error logging out:', error);
    }
};

export const completeOnboarding = async (userId: string) => {
    try {
        const db = await getDB();
        if (!db) return;

        await db.runAsync('UPDATE users SET isOnboardingFinished = 1 WHERE id = ?', [userId]);

        // Update local session
        const currentUser = await getCurrentUser();
        if (currentUser && currentUser.id === userId) {
            const updatedUser = { ...currentUser, isOnboardingFinished: true };
            await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(updatedUser));
        }
    } catch (error) {
        console.error('Error completing onboarding:', error);
    }
};

export const saveGeminiKey = async (userId: string, apiKey: string) => {
    try {
        const db = await getDB();
        if (!db) return;

        await db.runAsync('UPDATE users SET geminiApiKey = ? WHERE id = ?', [apiKey, userId]);

        // Update local session
        const currentUser = await getCurrentUser();
        if (currentUser && currentUser.id === userId) {
            const updatedUser = { ...currentUser, geminiApiKey: apiKey };
            await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(updatedUser));
        }
    } catch (error) {
        console.error('Error saving Gemini key:', error);
    }
};

export const getGeminiKeyFromDB = async (userId: string): Promise<string | null> => {
    try {
        const db = await getDB();
        if (!db) return null;

        const result: any[] = await db.getAllAsync('SELECT geminiApiKey FROM users WHERE id = ?', [userId]);
        if (result.length > 0) {
            return result[0].geminiApiKey;
        }
        return null;
    } catch (error) {
        console.error('Error fetching Gemini key from DB:', error);
        return null;
    }
};
