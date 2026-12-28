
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

How to Run Locally
1. Clone the repository:
git clone https://github.com/piyushrwt2026-dev/Smart-Notes-RAG-Assistant.git
2. Install backend dependencies:
npm install
3. Create a .env file in the root directory and add:
GEMINI_API_KEY=your_api_key
PORT=5000
4. Start the backend server:
node server.js
5. In a new terminal, navigate to the frontend folder, run npm install, and start the UI:
npm run dev
