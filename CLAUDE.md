# Cricket Hero

A RAG-based cricket Q&A application with a quirky pixel art aesthetic.

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS + NES.css
- **Backend**: FastAPI + LangChain + ChromaDB + SQLite
- **AI Models**:
  - Embeddings: OpenAI `text-embedding-3-large`
  - Chat: Anthropic `claude-haiku-4-5-20251001`

## Development

```bash
# Start all services
docker-compose up

# Access points
# - Frontend: http://localhost:5173
# - Backend API: http://localhost:8000
# - API docs: http://localhost:8000/docs
```

## Project Structure

- `backend/` - FastAPI application with RAG pipeline
- `frontend/` - React application with pixel art UI
- `scripts/` - Utility scripts for preloading data

## Environment Variables

Copy `.env.example` to `.env` and add your API keys:
- `ANTHROPIC_API_KEY` - For Claude chat generation
- `OPENAI_API_KEY` - For text embeddings

## Key Files

- `backend/app/rag.py` - RAG pipeline with LangChain
- `backend/app/wikipedia.py` - Wikipedia fetching and processing
- `frontend/src/components/chat/` - Chat interface components
- `frontend/src/components/debug/` - Debug panel for RAG inspection
