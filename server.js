import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// इन-मेमोरी वेक्टर स्टोर (हमारा मिनी वेक्टर डेटाबेस)
let vectorStore = [];

// Cosine Similarity निकालने का फंक्शन (दो वेक्टर्स कितने मिलते-जुलते हैं)
function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0, normA = 0, normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// 1. Endpoint: नोट्स को Chunk करके Embeddings स्टोर करना
app.post('/api/upload-notes', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'Text is required' });

    // टेक्स्ट को छोटे पैराग्राफ/चंक्स में तोड़ना
    const chunks = text.split('\n').filter(chunk => chunk.trim().length > 10);
    vectorStore = []; // पुराने नोट्स रीसेट करें

    for (const chunk of chunks) {
      const response = await ai.models.embedContent({
        model: 'gemini-embedding-001',
        contents: chunk,
      });
      vectorStore.push({
        text: chunk,
        embedding: response.embeddings[0].values
      });
    }

    res.json({ message: `Successfully indexed ${vectorStore.length} chunks!` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to process notes' });
  }
});

// 2. Endpoint: सवाल पूछना (Retrieval + Generation)
app.post('/api/ask', async (req, res) => {
  try {
    const { question } = req.body;
    if (vectorStore.length === 0) {
      return res.status(400).json({ error: 'Please upload notes first!' });
    }

    // सवाल का Embedding बनाना
    const qEmbedRes = await ai.models.embedContent({
      model: 'gemini-embedding-001',
      contents: question,
    });
    const questionEmbedding = qEmbedRes.embeddings[0].values;

    // टॉप 2 सबसे मिलते-जुलते चंक्स ढूंढना (Vector Search)
    const scoredChunks = vectorStore.map(item => ({
      text: item.text,
      score: cosineSimilarity(questionEmbedding, item.embedding)
    }));
    scoredChunks.sort((a, b) => b.score - a.score);
    const topContext = scoredChunks.slice(0, 2).map(c => c.text).join('\n');

    // Grounded Prompt के साथ LLM से जवाब लेना (ताकि Hallucination न हो)
    const prompt = `You are a helpful study assistant. Answer the question ONLY using the provided context. If the answer is not in the context, say "I don't find this information in your notes."

Context:
${topContext}

Question: ${question}`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
    });

    res.json({
      answer: response.text,
      sources: scoredChunks.slice(0, 2) // सोर्स दिखाना ताकि यूज़र वेरिफाई कर सके
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(process.env.PORT, () => {
  console.log(`Server running on http://localhost:${process.env.PORT}`);
});
app.listen(...)export default app;
