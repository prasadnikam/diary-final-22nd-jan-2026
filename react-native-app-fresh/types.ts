export enum View {
    HOME = 'HOME',
    DASHBOARD = 'DASHBOARD',
    DIARY = 'DIARY',
    STUDY = 'STUDY',
    TRAVEL = 'TRAVEL',
    FRIEND_CHAT = 'FRIEND_CHAT',
    SETTINGS = 'SETTINGS'
}

export enum Mood {
    GREAT = 'GREAT',
    GOOD = 'GOOD',
    NEUTRAL = 'NEUTRAL',
    STRESSED = 'STRESSED',
    BAD = 'BAD'
}

export interface Vibe {
    energy: number; // -1 (Low) to 1 (High)
    positivity: number; // -1 (Negative) to 1 (Positive)
    label: string;
    emoji: string;
}

export interface Attachment {
    id: string;
    type: 'image' | 'pdf' | 'audio';
    url: string; // Base64 or local URI
    name: string;
    duration?: number;
}

export interface JournalEntry {
    id: string;
    date: string; // ISO string
    content: string;
    mood: Mood;
    vibe?: Vibe;
    aiReflection?: string;
    tags: string[];
    attachments: Attachment[];
    type?: 'text' | 'conversation';
    includeInFeed?: boolean;
    synced?: boolean; // Mobile only
}

export interface SubTask {
    title: string;
    completed: boolean;
    estimatedMinutes?: number;
}

export interface Task {
    id: string;
    title: string;
    completed: boolean;
    dueDate?: string;
    priority: 'LOW' | 'MEDIUM' | 'HIGH';
    subject?: string;
    subtasks?: SubTask[];
    context?: 'PERSONAL' | 'PROFESSIONAL' | 'MIXED';
    energyLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
    tags?: string[];
    estimatedDurationMinutes?: number;
    category?: string;
    contextScore?: number;
    externalLink?: string;
    synced?: boolean; // Mobile only
}

export interface StudySession {
    id: string;
    subject: string;
    durationMinutes: number;
    date: string;
}

export interface Place {
    title: string;
    uri: string;
    address?: string;
    rating?: string;
}

export interface Trip {
    id: string;
    destination: string;
    description: string;
    places: Place[];
    status: 'PLANNED' | 'DREAM';
    imageUrl?: string;
    startDate?: string;
    endDate?: string;
    synced?: boolean; // Mobile only
}

// Old FriendProfile removed


export interface ChatMessage {
    id: string;
    role: 'user' | 'model';
    text: string;
    isError?: boolean;
}

// ... Feed interfaces can remain or be added if needed ...
export interface FeedPost {
    id: string;
    entryId: string;
    caption: string;
    likes: number;
    isLiked: boolean;
    timestamp: string;
    moodTag: Mood;
    images?: { uri: string }[];
    audio?: { uri: string; duration: number };
    user?: {
        name: string;
        handle: string;
        avatar: string;
    };
    synced?: boolean;
}

export interface AnalysisResult {
    sentiment: string;
    summary: string;
    advice: string;
    tags: string[];
}

export interface FeedItem {
    id: string;
    sourceType: 'DIARY' | 'MEMORY' | 'SYSTEM';
    sourceId?: string;
    content: string;
    metaData?: any;
    createdAt: string;
    likes: number;
    isLiked: boolean;
    isGetter?: boolean;
}

export interface FeedSettings {
    id: string;
    showDiaryEntries: boolean;
    showMemories: boolean;
    showSystemContent: boolean;
}

export interface Entity {
    id: string;
    name: string;
    type: 'PERSON' | 'EVENT' | 'FEELING';
    accumulated_context: string;
    media_url?: string;
    relationship?: string;
    created_at: string;
    updated_at: string;
    // New UI Fields
    emoji?: string;
    avatar?: string;
    intensity?: number;
    vibeScore?: number;
    count?: number;
    lastSeen?: string;
    lastInteraction?: string;
    lastDone?: string;
    description?: string;
    themeColor?: string;
    hasUnread?: boolean;
}

export interface EntityInteraction {
    id: string;
    entity_id: string;
    date: string;
    snippet: string;
    sentiment: number;
    journal_entry_id: string;
}

export interface UserSettings {
    theme: 'light' | 'dark' | 'auto';
}

export interface FeedComment {
    id: string;
    feedId: string;
    userId: string; // ID of the friend/entity or 'USER'
    content: string;
    timestamp: string;
    likes: number;
    parentCommentId?: string;
    isUser: boolean;
    user?: {
        name: string;
        avatar: string;
    };
    replies?: FeedComment[];
}

export interface FriendProfile {
    id: string; // Ensure ID is mandatory now
    name: string;
    personality: string;
    context: string;
    voiceName: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
    avatarUrl?: string;
    emoji?: string;
    synced?: boolean;
    isSystem?: boolean;
    // New fields for Context Feature
    age?: number;
    bio?: string;
    interactionConfig?: {
        frequency: 'ALWAYS' | 'SOMETIMES' | 'RARELY' | 'NEVER';
        tone: 'SUPPORTIVE' | 'FUNNY' | 'ROAST' | 'MOTIVATIONAL' | 'PHILOSOPHICAL';
        enabled: boolean;
    };
}

export interface User {
    id: string;
    username: string;
    passwordHash?: string; // Optional (we might not store it if we use simple auth or just check hash)
    geminiApiKey?: string;
    isOnboardingFinished: boolean;
    createdAt: string;
    agentConfig?: AgentConfig; // New field
}

export interface AgentConfig {
    tone: 'COMPASSIONATE' | 'STOIC' | 'TOUGH_LOVE';
    verbosity: 'CONCISE' | 'CONVERSATIONAL' | 'VERBOSE';
    humor: 'SERIOUS' | 'WITTY' | 'SARCASTIC';
    proactivity: 'REACTIVE' | 'BALANCED' | 'PROACTIVE';
    memoryScope: 'RECENT' | 'DEEP'; // Recent = 1 month, Deep = All time
    enabled: boolean;
}

export interface MemoryNode {
    id: string;
    userId: string;
    content: string;
    embedding: number[]; // Vector embedding
    type: 'FACT' | 'REFLECTION' | 'SUMMARY';
    sourceId?: string; // ID of the journal entry context
    createdAt: string;
    importance?: number; // 0-1 score
}

export interface AgentInteraction {
    id: string;
    userId: string;
    input: string; // User's message or context trigger
    output: string; // Agent's response
    actionType: 'CHAT' | 'FEED_CARD' | 'NOTIFICATION';
    timestamp: string;
    feedback?: 'THUMBS_UP' | 'THUMBS_DOWN';
}
