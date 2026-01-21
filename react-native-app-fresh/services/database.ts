import * as SQLite from 'expo-sqlite';
import { JournalEntry, Task, Trip, FriendProfile, Attachment, FeedPost } from '../types';
import { v4 as uuidv4 } from 'uuid';

let db: SQLite.SQLiteDatabase | null = null;



export const getDB = async (): Promise<SQLite.SQLiteDatabase | null> => {
    if (db) return db;
    await initDatabase();
    return db;
};

export const initDatabase = async () => {
    if (db) {
        console.log('Database already initialized');
        return;
    }
    try {
        console.log('Initializing database...');
        db = await SQLite.openDatabaseAsync('diary_ai_v2.db');
        console.log('Database opened');

        // --- USERS TABLE ---
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                username TEXT UNIQUE,
                password TEXT,
                geminiApiKey TEXT,
                isOnboardingFinished INTEGER DEFAULT 0,
                createdAt TEXT
            );
        `);

        // --- MIGRATION: DEFAULT USER ---
        // Check if we have any users. If not, create default 'Prasad'
        const userCountResult: any = await db.getAllAsync('SELECT COUNT(*) as count FROM users');
        const userCount = userCountResult[0]?.count || 0;

        let defaultUserId = 'default-prasad-id';

        if (userCount === 0) {
            console.log('Creating default user Prasad...');
            // Check if there is data in the system already (migration case)
            // We'll create the user 'Prasad' with password 'prasad'
            await db.runAsync(
                'INSERT INTO users (id, username, password, isOnboardingFinished, createdAt) VALUES (?, ?, ?, ?, ?)',
                [defaultUserId, 'Prasad', 'prasad', 1, new Date().toISOString()] // Default user assumed onboarding done? Or prompt says "onbaording should only happen once fofr nw user log ing". 
                // If it's the existing user, we can assume they might need onboarding or not. Let's say yes for now, or check requirements.
                // "this user onboarding should only happen once fofr nw user log ing".
                // Since Prasad is the "existing" user who owns all data, effectively he is not "new" to the data, but new to the "app flow"?
                // Let's set isOnboardingFinished = 1 for Prasad to skip it, as he has data. 
            );
        } else {
            // If users exist, get Prasad's ID if we need it for migration (unlikely if users exist)
            const prasadUser: any = await db.getAllAsync('SELECT id FROM users WHERE username = ?', ['Prasad']);
            if (prasadUser.length > 0) defaultUserId = prasadUser[0].id;
        }

        // --- DIARIES ---
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS diaries (
                id TEXT PRIMARY KEY,
                userId TEXT,
                date TEXT,
                content TEXT,
                mood TEXT,
                vibe TEXT,
                aiReflection TEXT,
                tags TEXT,
                attachments TEXT,
                type TEXT,
                includeInFeed INTEGER DEFAULT 1,
                synced INTEGER DEFAULT 0,
                FOREIGN KEY (userId) REFERENCES users (id)
            );
        `);
        // Migrations
        await safeExecute('ALTER TABLE diaries ADD COLUMN includeInFeed INTEGER DEFAULT 1;');
        await safeExecute('ALTER TABLE diaries ADD COLUMN vibe TEXT;');
        await safeExecute('ALTER TABLE diaries ADD COLUMN userId TEXT;');
        // Data Migration: Assign NULL userId to Prasad
        await db.runAsync('UPDATE diaries SET userId = ? WHERE userId IS NULL', [defaultUserId]);


        // --- TASKS ---
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS tasks (
                id TEXT PRIMARY KEY,
                userId TEXT,
                title TEXT,
                completed INTEGER,
                priority TEXT,
                subject TEXT,
                subtasks TEXT,
                context TEXT,
                energyLevel TEXT,
                tags TEXT,
                estimatedDurationMinutes INTEGER,
                category TEXT,
                synced INTEGER DEFAULT 0,
                FOREIGN KEY (userId) REFERENCES users (id)
            );
        `);
        await safeExecute('ALTER TABLE tasks ADD COLUMN userId TEXT;');
        await db.runAsync('UPDATE tasks SET userId = ? WHERE userId IS NULL', [defaultUserId]);


        // --- TRIPS ---
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS trips (
                id TEXT PRIMARY KEY,
                userId TEXT,
                destination TEXT,
                description TEXT,
                places TEXT,
                status TEXT,
                startDate TEXT,
                endDate TEXT,
                imageUrl TEXT,
                synced INTEGER DEFAULT 0,
                FOREIGN KEY (userId) REFERENCES users (id)
            );
        `);
        await safeExecute('ALTER TABLE trips ADD COLUMN userId TEXT;');
        await db.runAsync('UPDATE trips SET userId = ? WHERE userId IS NULL', [defaultUserId]);


        // --- FRIENDS ---
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS friends (
                id TEXT PRIMARY KEY,
                userId TEXT,
                name TEXT,
                personality TEXT,
                context TEXT,
                voiceName TEXT,
                avatarUrl TEXT,
                age INTEGER,
                bio TEXT,
                interactionConfig TEXT,
                isSystem INTEGER DEFAULT 0,
                synced INTEGER DEFAULT 0,
                FOREIGN KEY (userId) REFERENCES users (id)
            );
        `);
        await safeExecute('ALTER TABLE friends ADD COLUMN age INTEGER;');
        await safeExecute('ALTER TABLE friends ADD COLUMN bio TEXT;');
        await safeExecute('ALTER TABLE friends ADD COLUMN interactionConfig TEXT;');
        await safeExecute('ALTER TABLE friends ADD COLUMN userId TEXT;');
        await safeExecute('ALTER TABLE friends ADD COLUMN isSystem INTEGER DEFAULT 0;');

        await db.runAsync('UPDATE friends SET userId = ? WHERE userId IS NULL', [defaultUserId]);

        // Ensure Socrates exists for "default user" (and logic for new users handled in createDefaultFriends usually)
        // For now, let's just checking if Socrates exists for the default user
        const socratesCheck: any[] = await db.getAllAsync('SELECT * FROM friends WHERE id = ?', ['socrates-bot']);
        if (socratesCheck.length === 0) {
            await db.runAsync(
                `INSERT INTO friends (id, userId, name, personality, context, voiceName, avatarUrl, age, bio, interactionConfig, isSystem, synced)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    'socrates-bot',
                    defaultUserId,
                    'Socrates',
                    'Philosophical, Socratic, Questioning, Deep, Witty',
                    'The father of Western philosophy. He believes in questioning everything to find the truth.',
                    'Zephyr',
                    'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bc/Socrate_du_Louvre.jpg/480px-Socrate_du_Louvre.jpg', // Placeholder or local asset
                    71,
                    'The unexamined life is not worth living.',
                    JSON.stringify({ frequency: 'ALWAYS', tone: 'PHILOSOPHICAL', enabled: true }),
                    1,
                    0
                ]
            );
        }


        // --- FEEDS ---
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS feeds (
                id TEXT PRIMARY KEY,
                userId TEXT,
                diaryEntryId TEXT,
                content TEXT,
                imagePrompts TEXT,
                metaData TEXT,
                createdAt TEXT,
                likes INTEGER DEFAULT 0,
                isLiked INTEGER DEFAULT 0,
                synced INTEGER DEFAULT 0,
                FOREIGN KEY (userId) REFERENCES users (id),
                FOREIGN KEY (diaryEntryId) REFERENCES diaries (id)
            );
        `);
        await safeExecute('ALTER TABLE feeds ADD COLUMN userId TEXT;');
        await db.runAsync('UPDATE feeds SET userId = ? WHERE userId IS NULL', [defaultUserId]);


        // --- ENTITIES ---
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS entities (
                id TEXT PRIMARY KEY,
                userId TEXT,
                name TEXT,
                type TEXT,
                accumulated_context TEXT,
                media_url TEXT,
                synced INTEGER DEFAULT 0,
                FOREIGN KEY (userId) REFERENCES users (id)
            );
        `);
        await safeExecute('ALTER TABLE entities ADD COLUMN userId TEXT;');
        await db.runAsync('UPDATE entities SET userId = ? WHERE userId IS NULL', [defaultUserId]);


        // --- INTERACTIONS ---
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS entity_interactions (
                id TEXT PRIMARY KEY,
                userId TEXT,
                entity_id TEXT,
                journal_entry_id TEXT,
                date TEXT,
                snippet TEXT,
                sentiment_score REAL,
                synced INTEGER DEFAULT 0,
                FOREIGN KEY (userId) REFERENCES users (id),
                FOREIGN KEY (entity_id) REFERENCES entities (id),
                FOREIGN KEY (journal_entry_id) REFERENCES diaries (id)
            );
        `);
        await safeExecute('ALTER TABLE entity_interactions ADD COLUMN userId TEXT;');
        await db.runAsync('UPDATE entity_interactions SET userId = ? WHERE userId IS NULL', [defaultUserId]);


        // --- COMMENTS ---
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS feed_comments (
                id TEXT PRIMARY KEY,
                feedId TEXT,
                userId TEXT,
                content TEXT,
                timestamp TEXT,
                likes INTEGER DEFAULT 0,
                parentCommentId TEXT,
                isUser INTEGER DEFAULT 0,
                synced INTEGER DEFAULT 0,
                FOREIGN KEY (feedId) REFERENCES feeds (id)
            );
        `);
        // Comments are a bit trickier, 'userId' here refers to the author, which could be the Friend ID or the User ID.
        // But for data isolation, we might need an 'ownerId' to know whose feed this comment belongs to?
        // Actually, the 'feedId' links to 'feeds', which has 'userId'. So we can trace ownership through the feed.
        // So we don't strictly need to add an owner userId to comments if we query comments via feedId which is secure.


        // --- MEMORIES (Local Vector Store) ---
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS memories (
                id TEXT PRIMARY KEY,
                userId TEXT,
                content TEXT,
                embedding_json TEXT,
                type TEXT,
                sourceId TEXT,
                createdAt TEXT,
                synced INTEGER DEFAULT 0,
                FOREIGN KEY (userId) REFERENCES users (id)
            );
        `);
        await safeExecute('ALTER TABLE memories ADD COLUMN userId TEXT;');
        await db.runAsync('UPDATE memories SET userId = ? WHERE userId IS NULL', [defaultUserId]);


        // --- AGENT INTERACTIONS ---
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS agent_interactions (
                id TEXT PRIMARY KEY,
                userId TEXT,
                input TEXT,
                output TEXT,
                actionType TEXT,
                timestamp TEXT,
                feedback TEXT,
                synced INTEGER DEFAULT 0,
                FOREIGN KEY (userId) REFERENCES users (id)
            );
        `);
        await safeExecute('ALTER TABLE agent_interactions ADD COLUMN userId TEXT;');
        await db.runAsync('UPDATE agent_interactions SET userId = ? WHERE userId IS NULL', [defaultUserId]);


        // --- USERS UPDATE ---
        await safeExecute('ALTER TABLE users ADD COLUMN agentConfig TEXT;');

        console.log('Database initialized successfully with User support and Agent Tables');
    } catch (error) {
        console.error('Database initialization failed:', error);
    }
};

const safeExecute = async (query: string) => {
    try {
        if (!db) return;
        await db.execAsync(query);
    } catch (e) {
        // console.log('Query likely already executed or column exists');
    }
};

// --- DIARIES ---

export const saveDiaryEntry = async (userId: string, entry: JournalEntry) => {
    try {
        const database = await getDB();
        if (!database) return false;

        const synced = 0;
        await database.runAsync(
            `INSERT OR REPLACE INTO diaries (id, userId, date, content, mood, vibe, aiReflection, tags, attachments, type, includeInFeed, synced) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                entry.id,
                userId,
                entry.date,
                entry.content,
                entry.mood,
                entry.vibe ? JSON.stringify(entry.vibe) : null,
                entry.aiReflection || '',
                JSON.stringify(entry.tags),
                JSON.stringify(entry.attachments),
                entry.type || 'text',
                entry.includeInFeed ? 1 : 0,
                synced
            ]
        );
        return true;
    } catch (error) {
        console.error('Error saving diary:', error);
        return false;
    }
};

export const createDiaryEntry = async (data: {
    userId: string;
    content: string;
    mood?: string;
    date?: string;
    images?: any[];
    audio?: any;
    location?: any
}) => {
    try {
        const id = uuidv4();
        const entry: JournalEntry = {
            id,
            date: data.date || new Date().toISOString(),
            content: data.content,
            mood: (data.mood?.toUpperCase() as any) || 'NEUTRAL',
            vibe: undefined,
            aiReflection: '',
            tags: [],
            attachments: data.images || [],
            type: 'text',
            includeInFeed: true,
            synced: false
        };

        const success = await saveDiaryEntry(data.userId, entry);
        if (!success) throw new Error('Failed to save diary entry');
        return entry;
    } catch (error) {
        console.error('Error creating diary entry:', error);
        throw error;
    }
};

export const getDiaryEntries = async (userId: string): Promise<JournalEntry[]> => {
    try {
        const database = await getDB();
        if (!database) return [];

        const rows = await database.getAllAsync('SELECT * FROM diaries WHERE userId = ? ORDER BY date DESC', [userId]);
        return rows.map((row: any) => ({
            id: row.id,
            date: row.date,
            content: row.content,
            mood: row.mood,
            vibe: row.vibe ? JSON.parse(row.vibe) : undefined,
            aiReflection: row.aiReflection,
            tags: JSON.parse(row.tags || '[]'),
            attachments: JSON.parse(row.attachments || '[]'),
            type: row.type,
            includeInFeed: !!row.includeInFeed,
            synced: !!row.synced
        }));
    } catch (error) {
        console.error('Error fetching diaries:', error);
        return [];
    }
};

// --- TASKS ---

export const saveTask = async (userId: string, task: Task) => {
    try {
        const database = await getDB();
        if (!database) return false;

        await database.runAsync(
            `INSERT OR REPLACE INTO tasks (id, userId, title, completed, priority, subject, subtasks, context, energyLevel, tags, estimatedDurationMinutes, category, synced) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                task.id,
                userId,
                task.title,
                task.completed ? 1 : 0,
                task.priority,
                task.subject || '',
                JSON.stringify(task.subtasks || []),
                task.context || '',
                task.energyLevel || '',
                JSON.stringify(task.tags || []),
                task.estimatedDurationMinutes || 0,
                task.category || '',
                0 // synced
            ]
        );
        return true;
    } catch (error) {
        console.error('Error saving task:', error);
        return false;
    }
};

export const getTasks = async (userId: string): Promise<Task[]> => {
    try {
        const database = await getDB();
        if (!database) return [];

        const rows = await database.getAllAsync('SELECT * FROM tasks WHERE userId = ?', [userId]);
        return rows.map((row: any) => ({
            id: row.id,
            title: row.title,
            completed: !!row.completed,
            priority: row.priority,
            subject: row.subject,
            subtasks: JSON.parse(row.subtasks || '[]'),
            context: row.context,
            energyLevel: row.energyLevel,
            tags: JSON.parse(row.tags || '[]'),
            estimatedDurationMinutes: row.estimatedDurationMinutes,
            category: row.category,
            synced: !!row.synced
        }));
    } catch (error) {
        console.error('Error fetching tasks:', error);
        return [];
    }
};

// --- TRIPS ---

export const saveTrip = async (userId: string, trip: Trip) => {
    try {
        const database = await getDB();
        if (!database) return false;

        await database.runAsync(
            `INSERT OR REPLACE INTO trips (id, userId, destination, description, places, status, startDate, endDate, imageUrl, synced) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                trip.id,
                userId,
                trip.destination,
                trip.description,
                JSON.stringify(trip.places),
                trip.status,
                trip.startDate || '',
                trip.endDate || '',
                trip.imageUrl || '',
                0
            ]
        );
        return true;
    } catch (error) {
        console.error('Error saving trip:', error);
        return false;
    }
};

export const getTrips = async (userId: string): Promise<Trip[]> => {
    try {
        const database = await getDB();
        if (!database) return [];

        const rows = await database.getAllAsync('SELECT * FROM trips WHERE userId = ?', [userId]);
        return rows.map((row: any) => ({
            id: row.id,
            destination: row.destination,
            description: row.description,
            places: JSON.parse(row.places || '[]'),
            status: row.status,
            startDate: row.startDate,
            endDate: row.endDate,
            imageUrl: row.imageUrl,
            synced: !!row.synced
        }));
    } catch (error) {
        console.error('Error fetching trips:', error);
        return [];
    }
};

// --- FRIENDS ---

// --- COMMENTS ---

export const saveComment = async (comment: {
    id: string;
    feedId: string;
    userId: string;
    content: string;
    timestamp: string;
    isUser: boolean;
}) => {
    try {
        const database = await getDB();
        if (!database) return false;

        await database.runAsync(
            `INSERT INTO feed_comments (id, feedId, userId, content, timestamp, likes, isUser, synced) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                comment.id,
                comment.feedId,
                comment.userId,
                comment.content,
                comment.timestamp,
                0, // likes
                comment.isUser ? 1 : 0,
                0 // synced
            ]
        );
        return true;
    } catch (error) {
        console.error('Error saving comment:', error);
        return false;
    }
};

export const getComments = async (feedId: string) => {
    try {
        const database = await getDB();
        if (!database) return [];

        // Join with friends table to get name/avatar for non-user comments
        // But comments just have 'userId' which is the author ID. 
        // If isUser=1, we use current user profile. If isUser=0, we look up friend.
        // For simplicity, just fetch raw comments and let UI handle lookups for now.
        const rows = await database.getAllAsync('SELECT * FROM feed_comments WHERE feedId = ? ORDER BY timestamp ASC', [feedId]);
        return rows.map((row: any) => ({
            id: row.id,
            feedId: row.feedId,
            userId: row.userId,
            content: row.content,
            timestamp: row.timestamp,
            likes: row.likes,
            isUser: !!row.isUser
        }));
    } catch (error) {
        console.error('Error fetching comments:', error);
        return [];
    }
};

// --- FRIENDS ---

export const saveFriend = async (userId: string, friend: FriendProfile) => {
    try {
        const database = await getDB();
        if (!database) return false;

        await database.runAsync(
            `INSERT OR REPLACE INTO friends (id, userId, name, personality, context, voiceName, avatarUrl, age, bio, interactionConfig, isSystem, synced) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                friend.id || friend.name,
                userId,
                friend.name,
                friend.personality,
                friend.context,
                friend.voiceName,
                friend.avatarUrl || '',
                friend.age || null,
                friend.bio || '',
                friend.interactionConfig ? JSON.stringify(friend.interactionConfig) : null,
                friend.isSystem ? 1 : 0, // isSystem handling
                0
            ]
        );
        return true;
    } catch (error) {
        console.error('Error saving friend:', error);
        return false;
    }
};

export const getFriends = async (userId: string): Promise<FriendProfile[]> => {
    try {
        const database = await getDB();
        if (!database) return [];

        const rows = await database.getAllAsync('SELECT * FROM friends WHERE userId = ? ORDER BY isSystem DESC, name ASC', [userId]);
        return rows.map((row: any) => ({
            id: row.id,
            name: row.name,
            personality: row.personality,
            context: row.context,
            voiceName: row.voiceName,
            avatarUrl: row.avatarUrl,
            age: row.age,
            bio: row.bio,
            interactionConfig: row.interactionConfig ? JSON.parse(row.interactionConfig) : undefined,
            isSystem: !!row.isSystem,
            synced: !!row.synced
        }));
    } catch (error) {
        console.error('Error fetching friends:', error);
        return [];
    }
};

// --- FEEDS ---



export const saveFeedItem = async (userId: string, feed: FeedPost) => {
    try {
        const database = await getDB();
        if (!database) return false;

        await database.runAsync(
            `INSERT OR REPLACE INTO feeds (id, userId, diaryEntryId, content, imagePrompts, metaData, createdAt, likes, isLiked, synced) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                feed.id,
                userId,
                feed.entryId,
                feed.caption, // mapping caption to content
                '[]', // placeholder for imagePrompts
                JSON.stringify({
                    moodTag: feed.moodTag,
                    images: feed.images || [],
                    audio: feed.audio || null,
                    user: feed.user || null
                }), // storing extra fields in metaData
                feed.timestamp,
                feed.likes,
                feed.isLiked ? 1 : 0,
                0
            ]
        );
        return true;
    } catch (error) {
        console.error('Error saving feed:', error);
        return false;
    }
};

export const getFeedItems = async (userId: string): Promise<FeedPost[]> => {
    try {
        const database = await getDB();
        if (!database) return [];

        const rows = await database.getAllAsync('SELECT * FROM feeds WHERE userId = ? ORDER BY createdAt DESC', [userId]);
        return rows.map((row: any) => {
            const metaData = JSON.parse(row.metaData || '{}');
            return {
                id: row.id,
                entryId: row.diaryEntryId,
                caption: row.content,
                likes: row.likes,
                isLiked: !!row.isLiked,
                timestamp: row.createdAt,
                moodTag: metaData.moodTag || 'NEUTRAL',
                images: metaData.images || [],
                audio: metaData.audio || null,
                user: metaData.user || null,
                synced: !!row.synced
            };
        });
    } catch (error) {
        console.error('Error fetching feeds:', error);
        return [];
    }
};

// --- MEMORIES (VECTOR STORE) ---

export const saveMemory = async (
    id: string,
    userId: string,
    content: string,
    embedding: number[],
    type: string,
    sourceId: string | null
) => {
    try {
        const database = await getDB();
        if (!database) return false;

        await database.runAsync(
            `INSERT OR REPLACE INTO memories (id, userId, content, embedding_json, type, sourceId, createdAt, synced) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id,
                userId,
                content,
                JSON.stringify(embedding),
                type,
                sourceId,
                new Date().toISOString(),
                0
            ]
        );
        return true;
    } catch (error) {
        console.error('Error saving memory:', error);
        return false;
    }
};

export const getAllMemories = async (userId: string) => {
    try {
        const database = await getDB();
        if (!database) return [];
        return await database.getAllAsync('SELECT * FROM memories WHERE userId = ?', [userId]);
    } catch (error) {
        console.error('Error fetching memories:', error);
        return [];
    }
};

// --- AGENT CONFIG ---

export const saveAgentConfig = async (userId: string, config: any) => {
    try {
        const database = await getDB();
        if (!database) return false;
        await database.runAsync('UPDATE users SET agentConfig = ? WHERE id = ?', [JSON.stringify(config), userId]);
        return true;
    } catch (error) {
        console.error('Error saving agent config:', error);
        return false;
    }
};

export const getAgentConfig = async (userId: string) => {
    try {
        const database = await getDB();
        if (!database) return null;
        const result: any = await database.getAllAsync('SELECT agentConfig FROM users WHERE id = ?', [userId]);
        if (result.length > 0 && result[0].agentConfig) {
            return JSON.parse(result[0].agentConfig);
        }
        return null; // Return null so we can fall back to defaults
    } catch (error) {
        console.error('Error fetching agent config:', error);
        return null;
    }
};

export const getFeedItemByEntryId = async (userId: string, entryId: string): Promise<FeedPost | null> => {
    try {
        const database = await getDB();
        if (!database) return null;

        const rows = await database.getAllAsync('SELECT * FROM feeds WHERE diaryEntryId = ? AND userId = ?', [entryId, userId]);
        if (rows.length > 0) {
            const row: any = rows[0];
            const metaData = JSON.parse(row.metaData || '{}');
            return {
                id: row.id,
                entryId: row.diaryEntryId,
                caption: row.content,
                likes: row.likes,
                isLiked: !!row.isLiked,
                timestamp: row.createdAt,
                moodTag: metaData.moodTag || 'NEUTRAL',
                images: metaData.images || [],
                audio: metaData.audio || null,
                user: metaData.user || null,
                synced: !!row.synced
            };
        }
        return null;
    } catch (error) {
        console.error('Error fetching feed by entry id:', error);
        return null;
    }
};

// --- ENTITIES & MEMORIES ---

export const saveEntity = async (userId: string, entity: any) => {
    try {
        const database = await getDB();
        if (!database) return false;

        const accumulatedContext = entity.accumulated_context || `Category: ${entity.category || 'General'}`;

        await database.runAsync(
            `INSERT OR REPLACE INTO entities (id, userId, name, type, accumulated_context, media_url, synced) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                entity.id,
                userId,
                entity.name,
                entity.type,
                accumulatedContext,
                entity.media_url || null,
                0
            ]
        );
        return true;
    } catch (error) {
        console.error('Error manual saving entity:', error);
        return false;
    }
};



export const saveExtractedEntities = async (
    userId: string,
    entryId: string,
    entryDate: string,
    data: { people: any[], events: any[], feelings: any[] }
) => {
    try {
        const database = await getDB();
        if (!database) return false;

        // Helper to process a single list of entities
        const processEntities = async (list: any[], type: 'PERSON' | 'EVENT' | 'FEELING') => {
            if (!database) return;
            for (const item of list) {
                const name = item.name;
                // Basic deduplication by name and type (case-insensitive) for this user
                const existingRows = await database.getAllAsync(
                    'SELECT * FROM entities WHERE name = ? AND type = ? AND userId = ?',
                    [name, type, userId]
                );

                let entityId;
                let accumulatedContext = '';

                if (existingRows.length > 0) {
                    const existing = existingRows[0] as any;
                    entityId = existing.id;
                    accumulatedContext = existing.accumulated_context;
                } else {
                    entityId = uuidv4();
                    // Initial context
                    if (type === 'PERSON') accumulatedContext = `Relationship: ${item.relationship || 'Unknown'}`;
                    else if (type === 'EVENT') accumulatedContext = `Category: ${item.category || 'General'}`;
                    else accumulatedContext = `Intensity: ${item.intensity || 0}`;

                    await database.runAsync(
                        'INSERT INTO entities (id, userId, name, type, accumulated_context, synced) VALUES (?, ?, ?, ?, ?, ?)',
                        [entityId, userId, name, type, accumulatedContext, 0]
                    );
                }

                // Append new context to accumulated (simple append for now)
                const newContextSnippet = item.context || item.root_cause || '';
                if (newContextSnippet) {
                    const updatedContext = accumulatedContext + `\n- ${newContextSnippet} (${entryDate.split('T')[0]})`;
                    await database.runAsync('UPDATE entities SET accumulated_context = ? WHERE id = ?', [updatedContext, entityId]);
                }

                // Create Interaction
                const interactionId = uuidv4();
                const sentimentScore = item.sentiment ? (item.sentiment.toLowerCase().includes('positive') ? 1.0 : item.sentiment.toLowerCase().includes('negative') ? 0.0 : 0.5)
                    : (item.intensity ? item.intensity / 10 : 0.5);

                await database.runAsync(
                    `INSERT INTO entity_interactions (id, userId, entity_id, journal_entry_id, date, snippet, sentiment_score, synced)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                    [interactionId, userId, entityId, entryId, entryDate, newContextSnippet, sentimentScore, 0]
                );
            }
        };

        await processEntities(data.people || [], 'PERSON');
        await processEntities(data.events || [], 'EVENT');
        await processEntities(data.feelings || [], 'FEELING');

        return true;
    } catch (error) {
        console.error('Error saving extracted entities:', error);
        return false;
    }
};

export const getEntitiesByType = async (userId: string, type: 'PERSON' | 'EVENT' | 'FEELING') => {
    try {
        const database = await getDB();
        if (!database) return [];

        // Get entities with their most recent interaction date
        const rows = await database.getAllAsync(`
            SELECT e.*, MAX(ei.date) as last_seen_date, ei.snippet as last_snippet, COUNT(ei.id) as interaction_count
            FROM entities e
            LEFT JOIN entity_interactions ei ON e.id = ei.entity_id
            WHERE e.type = ? AND e.userId = ?
            GROUP BY e.id
            ORDER BY last_seen_date DESC
        `, [type, userId]);

        return rows.map((row: any) => ({
            id: row.id,
            name: row.name,
            type: row.type,
            accumulated_context: row.accumulated_context,
            media_url: row.media_url,
            lastSeen: row.last_seen_date,
            lastSnippet: row.last_snippet,
            count: row.interaction_count
        }));
    } catch (error) {
        console.error('Error fetching entities:', error);
        return [];
    }
};

export const getAllEntities = async (userId: string) => {
    try {
        const database = await getDB();
        if (!database) return [];

        const rows = await database.getAllAsync('SELECT * FROM entities WHERE userId = ?', [userId]);
        return rows.map((row: any) => ({
            id: row.id,
            name: row.name,
            type: row.type,
            accumulated_context: row.accumulated_context,
            media_url: row.media_url,
            synced: !!row.synced
        }));
    } catch (error) {
        console.error('Error fetching all entities:', error);
        return [];
    }
};

export const getEntityInteractions = async (userId: string, entityId: string) => {
    try {
        const database = await getDB();
        if (!database) return [];

        const rows = await database.getAllAsync(
            'SELECT * FROM entity_interactions WHERE entity_id = ? AND userId = ? ORDER BY date DESC',
            [entityId, userId]
        );
        return rows.map((row: any) => ({
            id: row.id,
            entity_id: row.entity_id,
            date: row.date,
            snippet: row.snippet,
            sentiment: row.sentiment_score
        }));
    } catch (error) {
        console.error('Error fetching interactions:', error);
        return [];
    }
};
