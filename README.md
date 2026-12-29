
Smart Notes RAG Assistant

A full-stack Retrieval-Augmented Generation (RAG) web application that allows users to index their study notes or text documents and ask context-grounded questions with source verification.

Features

• Document Chunking & Indexing: Splits raw text into manageable chunks and generates vector embeddings using Google's Gemini Embedding API (gemini-embedding-001).
• Semantic Vector Search: Uses Cosine Similarity to retrieve the most relevant context chunks for a given query.
• Grounded Generation (Anti-Hallucination): Instructs the LLM to answer strictly from the retrieved context and decline when information is missing.


Tech Stack

• Frontend: React (Vite), JavaScript, CSS
• Backend: Node.js, Express
• AI / LLM: Google GenAI SDK (Gemini Embeddings & LLM)

**Live Demo:**----> https://ainotesassistant01.vercel.app/
