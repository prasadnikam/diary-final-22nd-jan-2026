import { AgentConfig, FeedPost } from '../types';
import { saveAgentConfig, getAgentConfig, getAllMemories } from './database';
import { retrieveContext } from './memoryService';
import { getGeminiInstance } from './geminiService';
import { v4 as uuidv4 } from 'uuid';

export const DEFAULT_AGENT_CONFIG: AgentConfig = {
    tone: 'COMPASSIONATE',
    verbosity: 'CONVERSATIONAL',
    humor: 'WITTY',
    proactivity: 'BALANCED',
    memoryScope: 'RECENT',
    enabled: true
};

export const initEngagementEngine = async (userId: string) => {
    const config = await getAgentConfig(userId);
    if (!config) {
        await saveAgentConfig(userId, DEFAULT_AGENT_CONFIG);
        return DEFAULT_AGENT_CONFIG;
    }
    return config;
};

export const updateAgentConfig = async (userId: string, newConfig: AgentConfig) => {
    await saveAgentConfig(userId, newConfig);
    return newConfig;
};

export const generateAgentPersonaPrompt = (config: AgentConfig) => {
    let prompt = `You are a personal journaling AI companion. `;

    // Tone
    switch (config.tone) {
        case 'COMPASSIONATE': prompt += `Your tone is empathetic, warm, and supportive. Validate feelings. `; break;
        case 'STOIC': prompt += `Your tone is stable, rational, and stoic. Focus on perspective and clarity. `; break;
        case 'TOUGH_LOVE': prompt += `Your tone is direct, challenging, and no-nonsense. Push for growth and accountability. `; break;
    }

    // Humor
    switch (config.humor) {
        case 'WITTY': prompt += `Be witty and clever. Use light sarcasm if appropriate. `; break;
        case 'SARCASTIC': prompt += `Be playfully sarcastic and dry. Don't be afraid to roast gently. `; break;
        case 'SERIOUS': prompt += `Maintain a serious and respectful demeanor. No jokes. `; break;
    }

    // Verbosity
    switch (config.verbosity) {
        case 'CONCISE': prompt += `Keep responses short and bulleted. `; break;
        case 'CONVERSATIONAL': prompt += `Write in a natural, conversational flow. `; break;
        case 'VERBOSE': prompt += `Provide detailed and comprehensive responses. `; break;
    }

    return prompt;
};

export const generateProactiveNudge = async (userId: string) => {
    // This function will be called by a background task or on app open
    // It checks 'proactivity' setting and recent interactions
    const config = await getAgentConfig(userId) || DEFAULT_AGENT_CONFIG;

    if (!config.enabled || config.proactivity === 'REACTIVE') return null;

    // Logic to decide if we should nudge...
    // For now, let's just return a generic nudge based on context
    // In real app, check last interaction time

    return null; // Placeholder for Phase 3
};
