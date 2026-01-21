import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { JournalEntry, Task, FeedItem, Entity } from '../types';
import { config } from './api.config';
import { Platform } from 'react-native';

const api = axios.create({
    baseURL: config.apiUrl,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add API key to requests
api.interceptors.request.use(async (config) => {
    try {
        const apiKey = await SecureStore.getItemAsync('GEMINI_API_KEY');
        if (apiKey) {
            config.headers['X-Gemini-API-Key'] = apiKey;
        }
    } catch (error) {
        console.error('Error fetching API key from SecureStore:', error);
    }
    return config;
});

// Journal Entries
export const getJournalEntries = async (): Promise<JournalEntry[]> => {
    const response = await api.get('/journal-entries/');
    return response.data;
};

export const createJournalEntry = async (entry: Partial<JournalEntry>): Promise<JournalEntry> => {
    const response = await api.post('/journal-entries/', entry);
    return response.data;
};

export const updateJournalEntry = async (id: string, entry: Partial<JournalEntry>): Promise<JournalEntry> => {
    const response = await api.put(`/journal-entries/${id}/`, entry);
    return response.data;
};

export const deleteJournalEntry = async (id: string): Promise<void> => {
    await api.delete(`/journal-entries/${id}/`);
};

export const analyzeEntry = async (text: string) => {
    const response = await api.post('/analyze-journal/', { text });
    return response.data;
};

export const processEntities = async (entryId: string) => {
    const response = await api.post(`/journal-entries/${entryId}/process_entities/`);
    return response.data;
};

// Tasks
export const getTasks = async (): Promise<Task[]> => {
    const response = await api.get('/tasks/');
    return response.data;
};

export const createTask = async (task: Partial<Task>): Promise<Task> => {
    const response = await api.post('/tasks/', task);
    return response.data;
};

export const updateTask = async (id: string, task: Partial<Task>): Promise<Task> => {
    const response = await api.put(`/tasks/${id}/`, task);
    return response.data;
};

export const deleteTask = async (id: string): Promise<void> => {
    await api.delete(`/tasks/${id}/`);
};

export const generateStudyPlan = async (goal: string, time: string = 'next few days') => {
    const response = await api.post('/generate-study-plan/', { goal, time });
    return response.data;
};

// Feed
export const getFeedItems = async (): Promise<FeedItem[]> => {
    const response = await api.get('/feed-items/');
    return response.data;
};

export const likeFeedItem = async (id: string) => {
    const response = await api.post(`/feed-items/${id}/like/`);
    return response.data;
};

export const generateSystemContent = async () => {
    const response = await api.post('/feed-items/generate_system_content/');
    return response.data;
};

// Entities
export const getEntities = async (type?: 'PERSON' | 'EVENT' | 'FEELING'): Promise<Entity[]> => {
    const params = type ? { type } : {};
    const response = await api.get('/entities/', { params });
    return response.data;
};

export const getEntityTimeline = async (entityId: string) => {
    const response = await api.get(`/entities/${entityId}/timeline/`);
    return response.data;
};

// Chat
export const sendChatMessage = async (
    message: string,
    history: any[] = [],
    systemInstruction?: string
) => {
    const response = await api.post('/chat/', {
        message,
        history,
        systemInstruction,
    });
    return response.data;
};

export default api;
