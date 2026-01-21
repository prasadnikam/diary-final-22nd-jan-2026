import { saveMemory, getAllMemories } from './database';
import { getEmbedding, extractEntities } from './geminiService';
import { v4 as uuidv4 } from 'uuid';

// Simple Cosine Similarity in pure JS
const cosineSimilarity = (vecA: number[], vecB: number[]) => {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
};

export const processAndStoreMemory = async (userId: string, content: string, sourceId: string | null = null) => {
    try {
        // 1. Generate Embedding
        const embedding = await getEmbedding(content);
        if (!embedding) return null;

        // 2. Extract Entities (Facts)
        // We can optionally store specific entities as separate facts if needed, 
        // but for now we store the whole chunk as a memory node.

        // 3. Store to DB
        const id = uuidv4();
        await saveMemory(id, userId, content, embedding, 'REFLECTION', sourceId);
        console.log(`Memory stored: ${id}`);
        return id;
    } catch (error) {
        console.error('Error processing memory:', error);
        return null;
    }
};

export const retrieveContext = async (userId: string, query: string, limit: number = 3) => {
    try {
        console.log(`Retrieving context for: "${query}"`);
        const queryEmbedding = await getEmbedding(query);
        if (!queryEmbedding) return [];

        const allMemories = await getAllMemories(userId);

        // Calculate similarity for all (Brute force is fine for <10k items)
        const scoredMemories = allMemories.map((mem: any) => {
            const vec = JSON.parse(mem.embedding_json);
            return {
                ...mem,
                score: cosineSimilarity(queryEmbedding, vec)
            };
        });

        // Sort by score DESC
        scoredMemories.sort((a: any, b: any) => b.score - a.score);

        // Return top N
        return scoredMemories.slice(0, limit);

    } catch (error) {
        console.error('Error retrieving context:', error);
        return [];
    }
};

export const extractAndStoreFacts = async (userId: string, content: string, entryId: string, date: string) => {
    // Wrapper for the existing entity extraction but adding vector memory storage
    // 1. Existing Entity Extraction (Structured)
    const extracted = await extractEntities(content);
    // (We assume saveExtractedEntities is called separately or we call it here if we import it)

    // 2. Vector Memory (Unstructured/Semantic)
    await processAndStoreMemory(userId, content, entryId);
};
