import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Cosine Similarity निकालने का फंक्शन
function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0, normA = 0, normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// 1. Endpoint: नोट्स को Chunk करके Embeddings वापस भेजना (Stateless for Vercel)
app.post('/api/upload-notes', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'Text is required' });

    const chunks = text.split('\n').filter(chunk => chunk.trim().length > 10);
    const indexedData = [];

    for (const chunk of chunks) {
      const response = await ai.models.embedContent({
        model: 'gemini-embedding-001',
        contents: chunk,
      });
      indexedData.push({
        text: chunk,
        embedding: response.embeddings[0].values
      });
    }

    res.json({
      message: `Successfully indexed ${indexedData.length} chunks!`,
      chunks: indexedData
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message || 'Failed to process notes' });
  }
});

// 2. Endpoint: सवाल पूछना (Retrieval + Generation)
app.post('/api/ask', async (req, res) => {
  try {
    const { question, chunks } = req.body;
    if (!chunks || chunks.length === 0) {
      return res.status(400).json({ error: 'Please index notes first!' });
    }

    // सवाल का Embedding बनाना
    const qEmbedRes = await ai.models.embedContent({
      model: 'gemini-embedding-001',
      contents: question,
    });
    const questionEmbedding = qEmbedRes.embeddings[0].values;

    // टॉप 2 सबसे मिलते-जुलते चंक्स ढूंढना
    const scoredChunks = chunks.map(item => ({
      text: item.text,
      score: cosineSimilarity(questionEmbedding, item.embedding)
    }));
    scoredChunks.sort((a, b) => b.score - a.score);
    const topContext = scoredChunks.slice(0, 2).map(c => c.text).join('\n');

    // Grounded Prompt के साथ LLM से जवाब लेना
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
      sources: scoredChunks.slice(0, 2)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message || 'Failed to generate answer' });
  }
});

const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

export default app;
