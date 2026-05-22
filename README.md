## NexusBank AI – Banking Support Chatbot using RAG

This project is a production-grade Banking AI Assistant built using Retrieval-Augmented Generation (RAG). It provides accurate, context-aware answers to customer queries regarding banking policies, loans, and credit cards using Gemini LLM and Pinecone vector database.

## Live Links

- GitHub Repository: https://github.com/Ayush-0001/nexusbank-ai

## Architecture & Data Flow

```mermaid
graph TD
    A[User UI / Chat Interface] -->|1. Upload PDF/TXT| B(Backend Express API)
    A -->|2. Send Query| B
    
    B -->|Upload Flow| C[Parse File in Memory]
    C --> D[Chunking + Overlap]
    D --> E[Gemini Embedding API]
    E --> F[(Pinecone Vector DB)]
    
    B -->|Chat Flow| G[Gemini Embedding API]
    G -->|Vectorize Query| H[Query Pinecone top-K]
    H -->|Retrieve Context| I[Construct Prompt with History]
    I --> J[Gemini 2.5 Flash LLM]
    J -->|Grounded Response| B
    B --> A
```

## Features

1. **Dedicated Banking Focus**: Tailored system prompt to ONLY answer using provided banking context. If it doesn't know, it politely defers.
2. **Robust Document Parsing**: Supports both TXT and PDF file uploads.
3. **Advanced RAG**: 
   - Chunking with word overlap to preserve context boundaries.
   - Metadata-aware ingestion (document names, chunk indexes).
   - Top-K semantic retrieval (K=4).
4. **Conversational Memory**: Maintains chat history across interactions to handle anaphoric references (e.g., "What is the interest rate for *it*?").
5. **Modern UI**: A premium, responsive interface featuring typing indicators, dark mode, glassmorphism, and markdown rendering.

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- Pinecone Account
- Google Gemini API Key

### 1. Backend Setup
1. Navigate to the `backend` folder: `cd backend`
2. Install dependencies: `npm install`
3. Configure `.env` file based on `.env.example`:
   ```env
   PORT=5000
   GEMINI_API_KEY=your_gemini_key
   PINECONE_API_KEY=your_pinecone_key
   PINECONE_INDEX=your_index_name
   ```
4. Start the server: `npm start`

### 2. Frontend Setup
1. Navigate to the `frontend` folder: `cd frontend`
2. Install dependencies: `npm install`
3. Start the React development server: `npm start`

## Deployment

- **Backend** → [Render](https://render.com) (Web Service)
- **Frontend** → [Vercel](https://vercel.com) (Static / SPA)

### Backend (Render)
1. Push the repo to GitHub.
2. On Render, create a **New Web Service** and connect your repo.
3. Set the **Root Directory** to `backend`.
4. Render will auto-detect Node.js. Confirm:
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
5. Add environment variables:
   ```
   GEMINI_API_KEY=your_gemini_key
   PINECONE_API_KEY=your_pinecone_key
   PINECONE_INDEX=your_index_name
   ```
6. Deploy. Note the service URL (e.g. `https://nexusbank-api.onrender.com`).

### Frontend (Vercel)
1. On Vercel, import the same GitHub repo.
2. Set the **Root Directory** to `frontend`.
3. Vercel will auto-detect Create React App. Confirm:
   - **Build Command**: `npm run build`
   - **Output Directory**: `build`
4. Add an environment variable so the frontend knows the backend URL:
   ```
   REACT_APP_API_URL=https://nexusbank-api.onrender.com
   ```
5. Deploy. The included `vercel.json` handles SPA routing automatically.

> **Note:** File uploads use `multer.memoryStorage()` for compatibility with Render's ephemeral filesystem (no persistent disk needed).

## Tech Stack

Frontend:
- React.js
- Tailwind CSS

Backend:
- Node.js
- Express.js

AI/RAG:
- Gemini 2.5 Flash
- Pinecone Vector Database

Document Processing:
- PDF Parsing
- Text Chunking
- Semantic Retrieval

## Demo Script

1. **Start the app**. You will be greeted by the NexusBank AI Assistant.
2. **Test Baseline**: Ask "What is the interest rate for a personal loan?"
   - *Expected:* The AI says it doesn't know (because no context is loaded yet).
3. **Upload Data**: Click the upload area and upload `backend/data/banking_policy.txt`. Wait for the "Successfully indexed" message.
4. **Test Retrieval**: Ask "What is the interest rate for a personal loan?"
   - *Expected:* The AI states the rate is 10.5% (salaried) and 11.5% (self-employed).
5. **Test Memory**: Ask "What happens if I prepay it?"
   - *Expected:* The AI understands "it" means the personal loan, and explains the 2% and 4% prepayment penalties.
6. **Test Fallback**: Ask "How do I bake a cake?"
   - *Expected:* The AI politely states it does not have that information in its banking documents.

## API Documentation

- `GET /api/health`: Health check endpoint.
- `POST /api/upload`: Expects `multipart/form-data` with a `file` field (.pdf or .txt). Returns chunk ingestion status.
- `POST /api/chat`: Expects JSON body `{ "message": "string", "history": [{ role: "user"|"assistant", content: "string" }] }`. Returns `{ "reply": "string" }`.
