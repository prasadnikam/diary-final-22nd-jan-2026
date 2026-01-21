import { FeedComment, FriendProfile } from '../types';
import { getDB, getFriends, getFeedItemByEntryId, saveFriend } from './database';
import { generatePersonaComment } from './geminiService';
import { v4 as uuidv4 } from 'uuid';
// import * as Notifications from 'expo-notifications';

export const getCommentsForFeed = async (userId: string, feedId: string): Promise<FeedComment[]> => {
    try {
        const db = await getDB();
        if (!db) return [];

        const rows = await db.getAllAsync(
            'SELECT * FROM feed_comments WHERE feedId = ? ORDER BY timestamp ASC',
            [feedId]
        );

        // We need to attach user details for comments from Friends
        const allFriends = await getFriends(userId);
        const friendMap = new Map(allFriends.map(f => [f.id, f]));

        return rows.map((row: any) => {
            const isUser = !!row.isUser;
            let user = undefined;

            if (isUser) {
                user = {
                    name: 'You',
                    avatar: 'https://ui-avatars.com/api/?name=You&background=random' // Placeholder
                };
            } else {
                const friend = friendMap.get(row.userId);
                if (friend) {
                    user = {
                        name: friend.name,
                        avatar: friend.avatarUrl || 'https://ui-avatars.com/api/?name=' + friend.name
                    };
                } else {
                    user = {
                        name: 'Unknown',
                        avatar: 'https://ui-avatars.com/api/?name=?'
                    };
                }
            }

            return {
                id: row.id,
                feedId: row.feedId,
                userId: row.userId,
                content: row.content,
                timestamp: row.timestamp,
                likes: row.likes,
                parentCommentId: row.parentCommentId,
                isUser: isUser,
                user: user,
                synced: !!row.synced
            };
        });
    } catch (error) {
        console.error('Error fetching comments:', error);
        return [];
    }
};

export const postComment = async (
    feedId: string,
    content: string,
    userId: string,
    isUser: boolean,
    parentCommentId?: string
): Promise<FeedComment | null> => {
    try {
        const db = await getDB();
        if (!db) return null;

        const newComment: FeedComment = {
            id: uuidv4(),
            feedId,
            userId,
            content,
            timestamp: new Date().toISOString(),
            likes: 0,
            parentCommentId,
            isUser,
            // User object will be hydrated on fetch or UI can handle it optimistically
        };

        await db.runAsync(
            `INSERT INTO feed_comments (id, feedId, userId, content, timestamp, likes, parentCommentId, isUser, synced)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                newComment.id,
                newComment.feedId,
                newComment.userId,
                newComment.content,
                newComment.timestamp,
                newComment.likes,
                newComment.parentCommentId || null,
                newComment.isUser ? 1 : 0,
                0
            ]
        );

        return newComment;
    } catch (error) {
        console.error('Error posting comment:', error);
        return null;
    }
};

// Triggered when a new feed is created or manually
export const generateAIComments = async (userId: string, feedId: string, feedContent: string, targetFriendIds?: string[]) => {
    try {
        const friends = await getFriends(userId);
        // Filter friends who have interaction enabled
        const activeFriends = friends.filter(f =>
            f.interactionConfig?.enabled !== false // Default to true if undefined, or check explicit enablement
        );

        if (activeFriends.length === 0) return;

        // If specific friends targets provided, use them. Otherwise random.
        let selected: FriendProfile[] = [];

        if (targetFriendIds && targetFriendIds.length > 0) {
            selected = activeFriends.filter(f => targetFriendIds.includes(f.id));
        } else {
            // Shuffle and pick 1-3 friends to comment randomly based on frequency
            const shuffled = activeFriends.sort(() => 0.5 - Math.random());

            for (const friend of shuffled) {
                if (selected.length >= 3) break;

                // Check frequency (simplified logic)
                if (friend.interactionConfig?.frequency === 'NEVER') continue;
                if (friend.interactionConfig?.frequency === 'RARELY' && Math.random() > 0.3) continue;
                if (friend.interactionConfig?.frequency === 'SOMETIMES' && Math.random() > 0.6) continue;

                selected.push(friend);
            }
            // Ensure at least one if available and none selected by chance
            if (activeFriends.length > 0 && selected.length === 0) {
                selected.push(activeFriends[0]);
            }
        }

        for (const friend of selected) {
            // No frequency check if manually selected
            const forceComment = !!(targetFriendIds && targetFriendIds.length > 0);

            if (!forceComment) {
                if (friend.interactionConfig?.frequency === 'NEVER') continue;
            }

            const commentText = await generatePersonaComment(
                friend,
                feedContent,
                friend.bio || friend.context || '' // Use bio/context as background, fallback to empty string
            );

            if (commentText) {
                await postComment(feedId, commentText, friend.id, false);

                // Local Notification
                // Local Notification - Disabled for Expo Go (SDK 53+ requires dev build)
                // await Notifications.scheduleNotificationAsync({
                //     content: {
                //         title: `New comment from ${friend.name}`,
                //         body: commentText,
                //         data: { feedId, screen: 'FeedDetail' },
                //     },
                //     trigger: null, // Asap
                // });
                console.log(`[Mock Notification] New comment from ${friend.name}: ${commentText}`);
            }
        }

    } catch (error) {
        console.error('Error generating AI comments:', error);
    }
};
