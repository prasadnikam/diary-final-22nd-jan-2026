import { getDB, saveFriend, getFriends, saveComment } from './database';
import { generatePersonaComment } from './geminiService';
import { FriendProfile, FeedPost } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { scheduleCommentNotification } from './notificationService';

export const SOCRATES_ID = 'socrates-bot';
// ... (rest of imports)

export const ensureSocrates = async (userId: string) => {
    try {
        const db = await getDB();
        if (!db) return;

        const socratesId = `socrates-${userId}`;
        const friends = await getFriends(userId);
        const existing = friends.find(f => f.id === socratesId);

        if (!existing) {
            const socrates: FriendProfile = {
                id: socratesId,
                name: 'Socrates',
                personality: 'Philosophical, Socratic, Questioning, Deep, Witty',
                context: 'The father of Western philosophy. He believes in questioning everything to find the truth.',
                voiceName: 'Zephyr',
                avatarUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bc/Socrate_du_Louvre.jpg/480px-Socrate_du_Louvre.jpg',
                age: 71,
                bio: "I am your philosophical companion. Write in your diary, and I'll help you examine your life.",
                interactionConfig: { frequency: 'ALWAYS', tone: 'PHILOSOPHICAL', enabled: true },
                isSystem: true,
                synced: false
            };
            await saveFriend(userId, socrates);
            console.log(`Socrates created for user ${userId}`);
        }
    } catch (error) {
        console.error('Error ensuring Socrates:', error);
    }
};

export const generateEngagement = async (userId: string, feed: FeedPost) => {
    try {
        const socratesId = `socrates-${userId}`;

        // verify socrates exists
        const friends = await getFriends(userId);
        let socrates = friends.find(f => f.id === socratesId);

        if (!socrates) {
            await ensureSocrates(userId);
            const refetchedFriends = await getFriends(userId);
            socrates = refetchedFriends.find(f => f.id === socratesId);
        }

        if (socrates) {
            const commentText = await generatePersonaComment(socrates, feed.caption, socrates.context);
            if (commentText) {
                // Save comment using database service
                await saveComment({
                    id: uuidv4(),
                    feedId: feed.id,
                    userId: socrates.id, // The author is Socrates
                    content: commentText,
                    timestamp: new Date().toISOString(),
                    isUser: false
                });
                console.log('Socrates commented:', commentText);

                // Notify user
                await scheduleCommentNotification(socrates.name, commentText);
            }
        }

    } catch (error) {
        console.error('Error in engagement generation:', error);
    }
};
