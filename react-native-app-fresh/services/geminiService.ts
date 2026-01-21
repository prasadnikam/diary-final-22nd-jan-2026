import { GoogleGenerativeAI } from '@google/generative-ai';

const MODEL_NAME = 'gemini-2.0-flash';

let genAI: GoogleGenerativeAI | null = null;
let currentApiKey: string | null = null;

export const setApiKey = (key: string | null) => {
    currentApiKey = key;
    if (key) {
        genAI = new GoogleGenerativeAI(key);
    } else {
        genAI = null;
    }
};

export const getApiKey = () => currentApiKey;

export const initializeGemini = async (key?: string) => {
    if (key) {
        setApiKey(key);
    }
    // If no key provided, we assume it's already set via setApiKey
    if (!currentApiKey) {
        throw new Error('API Key not found. Please set it in Settings.');
    }
    if (!genAI) {
        genAI = new GoogleGenerativeAI(currentApiKey);
    }
    return genAI;
};

import { getCurrentUser, getGeminiKeyFromDB } from './auth';

export const getGeminiInstance = async () => {
    if (!genAI) {
        if (currentApiKey) {
            await initializeGemini(currentApiKey);
        } else {
            // Try to fetch from auth storage
            try {
                const user = await getCurrentUser();

                // 1. Check in session
                if (user && user.geminiApiKey) {
                    await initializeGemini(user.geminiApiKey);
                    return genAI!;
                }

                // 2. Check in DB (Source of Truth) if we have a user
                if (user && user.id) {
                    const dbKey = await getGeminiKeyFromDB(user.id);
                    if (dbKey) {
                        // Update local cache and session implicitly by initializing
                        await initializeGemini(dbKey);
                        // Ideally we should update the session here too to avoid constant DB hits, but for now functionality first.
                        return genAI!;
                    }
                }

                throw new Error('API Key not configured. Please Go to Settings -> API Key.');

            } catch (authError) {
                // If getCurrentUser fails or returns null, or initializeGemini fails
                console.error("Failed to auto-initialize Gemini:", authError);
                throw new Error('API Key not configured and failed to retrieve from session. Please Go to Settings -> API Key.');
            }
        }
    }
    return genAI!;
};

export const analyzeJournalEntry = async (text: string) => {
    const ai = await getGeminiInstance();
    const model = ai.getGenerativeModel({ model: MODEL_NAME });

    const prompt = `Analyze this journal entry and provide insights:
"${text}"

Return a JSON object with:
- sentiment (string): Overall emotional tone
- reflection (string): A thoughtful 2-3 sentence reflection
- tags (array of strings): 3-5 relevant tags

Format: {"sentiment": "...", "reflection": "...", "tags": [...]}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const responseText = response.text();

    // Clean up markdown code blocks if present
    const cleanText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleanText);
};

export const generateStudyPlan = async (goal: string, timeframe: string = 'next few days') => {
    const ai = await getGeminiInstance();
    const model = ai.getGenerativeModel({ model: MODEL_NAME });

    const prompt = `Create a concrete list of study tasks for: "${goal}". Timeframe: ${timeframe}.
Return ONLY a raw JSON object with a 'tasks' key.
Each task object must have: 'title', 'priority' (HIGH/MEDIUM/LOW), 'subject'.
Do not use markdown.

Format: {"tasks": [{"title": "...", "priority": "...", "subject": "..."}]}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const responseText = response.text();

    const cleanText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleanText);
};

export const chatWithAI = async (
    message: string,
    history: Array<{ role: string; parts: Array<{ text: string }> }> = [],
    systemInstruction?: string
) => {
    const ai = await getGeminiInstance();
    const model = ai.getGenerativeModel({
        model: MODEL_NAME,
        systemInstruction: systemInstruction,
    });

    const chat = model.startChat({
        history: history,
    });

    const result = await chat.sendMessage(message);
    const response = await result.response;
    return response.text();
};

export const transcribeAudio = async (base64Audio: string, mimeType: string) => {
    try {
        const ai = await getGeminiInstance();
        const model = ai.getGenerativeModel({ model: MODEL_NAME });

        const prompt = 'Transcribe this audio exactly as spoken. Return ONLY the transcription text, no introductions, no timestamps, no speaker labels.';

        // Construct the inline data part
        const audioPart = {
            inlineData: {
                data: base64Audio,
                mimeType: mimeType,
            },
        };

        const result = await model.generateContent([prompt, audioPart]);
        const response = await result.response;
        return response.text();
    } catch (error: any) {
        console.error("Gemini Transcription Error:", error);
        throw new Error(`Transcription failed: ${error.message || "Unknown error"}`);
    }
};

export const extractEntities = async (content: string, knownEntities: string[] = []) => {
    const ai = await getGeminiInstance();
    // Use a generation config for JSON to ensure parsing works
    const model = ai.getGenerativeModel({
        model: MODEL_NAME,
        generationConfig: { responseMimeType: "application/json" }
    });

    const knownEntitiesString = knownEntities.length > 0
        ? `Known Entities (Use these exact names if referring to the same person/event): ${knownEntities.join(', ')}`
        : '';

    const prompt = `You are an expert Psychologist and Data Scientist. Analyze the following diary entry. 
    Extract unique entities into JSON format. 
    ${knownEntitiesString}
    For 'People', infer the relationship, sentiment (Positive/Neutral/Negative), and summarize interaction context.
    For 'Feelings', rate intensity 1-10 and identify root cause.
    For 'Events', categorize them and identify date/time if possible.
    
    Return ONLY a raw JSON object with keys: 'people', 'events', 'feelings'.
    Each key should be an array. If no entities of a type are found, return an empty array.
    
    Example format:
    {
      "people": [{"name": "Sarah", "relationship": "friend", "sentiment": "Positive", "context": "Had lunch together"}],
      "events": [{"name": "Lunch at cafe", "category": "social", "date": null, "context": "New cafe downtown"}],
      "feelings": [{"name": "happiness", "intensity": 8, "root_cause": "Good conversation with friend"}]
    }

    Entry:
    "${content}"`;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const responseText = response.text();

        // With JSON mode, it should be clean JSON, but nice to be safe
        const cleanText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(cleanText);
    } catch (error) {
        console.error("Gemini Extraction Error:", error);
        return { people: [], events: [], feelings: [] };
    }
};

export const generatePersonaComment = async (
    friend: any, // FriendProfile
    feedContent: string,
    context: string
) => {
    try {
        const ai = await getGeminiInstance();
        const model = ai.getGenerativeModel({ model: MODEL_NAME });

        const tone = friend.interactionConfig?.tone || 'SUPPORTIVE';
        const personality = friend.personality || 'Friend';

        const prompt = `
        Roleplay as a character named "${friend.name}".
        Personality: ${personality}.
        Context/Bio: ${context}.
        Current Tone: ${tone}.

        Task: Write a short, engaging comment (max 2 sentences) on this social media post from your friend.
        Post: "${feedContent}"

        Constraints:
        - Be natural and conversational.
        - Match the persona and tone.
        - Do NOT include any intro like "Comment:"
        - Do NOT use hashtags unless it's very relevant to the persona.
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text().trim();
    } catch (error) {
        console.error('Error generating persona comment:', error);
        return null;
    }
};

export const getEmbedding = async (text: string) => {
    try {
        const ai = await getGeminiInstance();
        const model = ai.getGenerativeModel({ model: "text-embedding-004" }); // Optimized embedding model
        const result = await model.embedContent(text);
        return result.embedding.values;
    } catch (error) {
        console.error('Error generating embedding:', error);
        return null;
    }
};
