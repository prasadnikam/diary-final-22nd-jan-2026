import { JournalEntry, FeedPost, Mood } from '../types';
import { getGeminiInstance } from './geminiService';
import { saveFeedItem, getFeedItemByEntryId, getFeedItems } from './database';
import { generateEngagement } from './engagementService';

import { v4 as uuidv4 } from 'uuid';

const MODEL_NAME = 'gemini-2.0-flash';

export const generateFeedFromEntry = async (userId: string, entry: JournalEntry, forceCreate: boolean = false): Promise<FeedPost | null> => {
    try {
        // 1. Check if feed already exists (unless forced)
        if (!forceCreate) {
            const existingFeed = await getFeedItemByEntryId(userId, entry.id);
            if (existingFeed) {
                return existingFeed;
            }
        }

        // 2. Call Gemini
        const ai = await getGeminiInstance();
        const model = ai.getGenerativeModel({ model: MODEL_NAME });

        const prompt = `You are a social media expert. Convert this diary entry into a viral-style social media post (like a Twitter/X thread opener or an Instagram caption). 
        
        Rules:
        - Keep it under 280 characters.
        - Make it engaging, relatable, or inspiring.
        - Use 2-3 relevant hashtags.
        - Capture the core emotion of the entry.
        - Do NOT use quotes around the output.
        - Do NOT include any intro text like "Here is the post:". Just the post content.

        Diary Entry: "${entry.content}"
        Mood: ${entry.mood}
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const generatedContent = response.text().trim();

        // 3. Create Feed Item
        const newFeed: FeedPost = {
            id: uuidv4(),
            entryId: entry.id,
            caption: generatedContent,
            likes: 0,
            isLiked: false,
            timestamp: new Date().toISOString(),
            moodTag: entry.mood,
            images: entry.attachments.filter(a => a.type === 'image' || a.type === 'pdf').map(a => ({ uri: a.url })).length > 0
                ? entry.attachments.filter(a => a.type === 'image' || a.type === 'pdf').map(a => ({ uri: a.url }))
                : [{ uri: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=2070&auto=format&fit=crop' }], // Dummy image for POC
            audio: entry.attachments.find(a => a.type === 'audio')
                ? { uri: entry.attachments.find(a => a.type === 'audio')!.url, duration: entry.attachments.find(a => a.type === 'audio')!.duration || 0 }
                : undefined,
            user: {
                name: 'My Diary',
                handle: '@mydiary',
                avatar: 'https://api.dicebear.com/9.x/avataaars/png?seed=Felix'
            },
            synced: false
        };

        // 4. Save to DB
        const saved = await saveFeedItem(userId, newFeed);
        if (saved) {
            // Trigger Socrates Engagement (Async)
            generateEngagement(userId, newFeed).catch(e => console.error("Engagement error:", e));
            return newFeed;
        } else {
            console.error('Failed to save generated feed');
            return null;
        }

    } catch (error) {
        console.error('Error generating feed:', error);
        return null;
    }
};

export const getAllFeeds = async (userId: string): Promise<FeedPost[]> => {
    return await getFeedItems(userId);
};
