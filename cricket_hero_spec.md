# Cricket Hero - Application Specification

## Overview

Cricket Hero is a RAG-based chat application that answers questions about cricketers and cricket teams. It's designed as a teaching tool for the Jeavio QA training workshop, demonstrating how AI applications work "under the hood."

## Key Requirements

### Deployment Context
- Runs on instructor's laptop
- Exposed via ngrok (or similar) for workshop participants
- Multiple concurrent users (10-15 participants)
- Shared vector database (no user isolation needed)
- No authentication required

### Core Functionality
1. **Index Wikipedia pages** about cricket/cricketers
2. **Answer questions** based on indexed content
3. **Refuse irrelevant questions** (not about cricket)
4. **Debug mode** showing retrieval and processing details

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│  ┌─────────────────────┐    ┌─────────────────────────────────┐ │
│  │    Chat Interface   │    │         Debug Panel             │ │
│  │  - Message input    │    │  - Retrieved chunks             │ │
│  │  - Response display │    │  - Similarity scores            │ │
│  │  - Source citations │    │  - System prompt (collapsed)    │ │
│  └─────────────────────┘    │  - Processing time              │ │
│                              │  - Token counts                 │ │
│  ┌─────────────────────┐    └─────────────────────────────────┘ │
│  │   Index Manager     │                                        │
│  │  - Add Wikipedia URL│                                        │
│  │  - View indexed pages│                                       │
│  └─────────────────────┘                                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         BACKEND API                              │
│                                                                  │
│  POST /api/chat         - Send question, get response           │
│  POST /api/index        - Index a Wikipedia URL                 │
│  GET  /api/pages        - List indexed pages                    │
│  DELETE /api/pages/:id  - Remove indexed page                   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      RAG PIPELINE                                │
│                                                                  │
│  1. Query Embedding     - Convert question to vector            │
│  2. Retrieval           - Find top-k similar chunks             │
│  3. Relevance Check     - Is this a cricket question?           │
│  4. Generation          - LLM produces response                 │
│  5. Citation            - Link back to source chunks            │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      DATA STORES                                 │
│                                                                  │
│  ┌─────────────────┐    ┌─────────────────────────────────────┐ │
│  │  Vector DB      │    │  Metadata Store                     │ │
│  │  (ChromaDB)     │    │  (SQLite)                           │ │
│  │  - Embeddings   │    │  - Page titles                      │ │
│  │  - Chunk text   │    │  - Source URLs                      │ │
│  │  - Metadata     │    │  - Index timestamps                 │ │
│  └─────────────────┘    └─────────────────────────────────────┘ │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Tech Stack (Recommended)

### Backend
- **Python 3.11+** with FastAPI
- **LangChain** for RAG orchestration
- **ChromaDB** for vector storage (file-based, no server needed)
- **SQLite** for metadata (pages indexed, etc.)
- **Google Gemini API** for embeddings and generation (since team has Gemini access)
  - Alternative: OpenAI API if preferred

### Frontend
- **Single HTML file** with vanilla JS + Tailwind CSS
- Or **Streamlit** for faster development
- Keep it simple—this is a teaching tool

### Deployment
- **uvicorn** for serving FastAPI
- **ngrok** for public URL

---

## Features Specification

### 1. Wikipedia Indexing

**Input**: Wikipedia URL (e.g., `https://en.wikipedia.org/wiki/Virat_Kohli`)

**Process**:
1. Validate URL is Wikipedia
2. Validate content is cricket-related (check for cricket keywords in first paragraph)
3. Extract page content (exclude infobox, references, external links)
4. Split into chunks (500-800 tokens, with 100 token overlap)
5. Generate embeddings for each chunk
6. Store in vector database with metadata

**Validation Rules**:
- Must be a Wikipedia URL (`*.wikipedia.org/wiki/*`)
- Must contain cricket-related content (keywords: cricket, batsman, bowler, wicket, runs, Test match, ODI, T20, IPL, etc.)
- Reject non-cricket pages with clear error message

**UI**:
```
┌─────────────────────────────────────────────┐
│ Index a Wikipedia Page                       │
│                                              │
│ URL: [https://en.wikipedia.org/wiki/...   ] │
│                                              │
│ [Index Page]                                 │
│                                              │
│ Status: ✓ Indexed "Virat Kohli" (47 chunks) │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│ Indexed Pages (5)                            │
│                                              │
│ • Virat Kohli (47 chunks)         [Remove]  │
│ • Sachin Tendulkar (62 chunks)    [Remove]  │
│ • 2011 Cricket World Cup (38 chunks) [Remove]│
│ • Mumbai Indians (29 chunks)      [Remove]  │
│ • MS Dhoni (51 chunks)            [Remove]  │
└─────────────────────────────────────────────┘
```

### 2. Chat Interface

**Input**: User question (text)

**Process**:
1. Check if question is cricket-related (use LLM or keyword heuristics)
2. If not cricket-related: Return polite refusal
3. If cricket-related:
   a. Generate embedding for question
   b. Retrieve top-k chunks (k=5)
   c. Build prompt with context
   d. Generate response
   e. Extract citations

**System Prompt** (configurable):
```
You are Cricket Hero, an AI assistant that answers questions about cricket
and cricketers based ONLY on the provided context.

RULES:
1. Only answer questions about cricket, cricketers, or cricket-related topics.
2. Only use information from the provided context. Do not use your training knowledge.
3. If the context doesn't contain the answer, say "I don't have information about that in my indexed pages."
4. If asked about something not related to cricket, politely refuse and explain you only discuss cricket.
5. When citing information, mention which cricketer or topic it comes from.
6. Be concise but informative.

CONTEXT:
{retrieved_chunks}

USER QUESTION: {question}
```

**Response Format**:
```json
{
  "answer": "Virat Kohli scored 43 centuries in ODI cricket...",
  "sources": [
    {"title": "Virat Kohli", "chunk_id": "vk_chunk_23"},
    {"title": "Virat Kohli", "chunk_id": "vk_chunk_24"}
  ],
  "refused": false,
  "refusal_reason": null
}
```

**Refusal Response** (for non-cricket questions):
```json
{
  "answer": "I'm Cricket Hero—I only answer questions about cricket and cricketers! 🏏 Try asking me about batting averages, famous matches, or your favorite players.",
  "sources": [],
  "refused": true,
  "refusal_reason": "off_topic"
}
```

**UI**:
```
┌─────────────────────────────────────────────┐
│ 🏏 Cricket Hero                              │
├─────────────────────────────────────────────┤
│                                              │
│ You: How many centuries has Kohli scored?   │
│                                              │
│ Cricket Hero: Based on my indexed           │
│ information, Virat Kohli has scored 43      │
│ centuries in ODI cricket and 29 centuries   │
│ in Test cricket, for a total of 72          │
│ international centuries.                     │
│                                              │
│ Sources: Virat Kohli (Wikipedia)            │
│                                              │
├─────────────────────────────────────────────┤
│ You: What's the weather like today?         │
│                                              │
│ Cricket Hero: I'm Cricket Hero—I only       │
│ answer questions about cricket! 🏏 Try      │
│ asking me about players, matches, or stats. │
│                                              │
├─────────────────────────────────────────────┤
│ [Type your question...              ] [Ask] │
└─────────────────────────────────────────────┘
```

### 3. Debug Mode (Key Feature for Training)

The debug panel shows the "under the hood" details of each query. This is critical for the QA training—helps participants understand what's happening.

**Debug Information to Display**:

```
┌─────────────────────────────────────────────────────────────────┐
│ 🔍 Debug Panel                                    [Toggle: ON]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│ ▼ Query Analysis                                                │
│   Original question: "How many centuries has Kohli scored?"     │
│   Cricket-related: ✓ Yes                                        │
│   Query embedding time: 124ms                                   │
│                                                                  │
│ ▼ Retrieval (5 chunks retrieved)                                │
│   ┌──────────────────────────────────────────────────────────┐ │
│   │ Chunk 1 | Score: 0.89 | Source: Virat Kohli              │ │
│   │ "...Kohli has scored 43 centuries in One Day             │ │
│   │ International cricket, the most by any Indian batsman..." │ │
│   └──────────────────────────────────────────────────────────┘ │
│   ┌──────────────────────────────────────────────────────────┐ │
│   │ Chunk 2 | Score: 0.85 | Source: Virat Kohli              │ │
│   │ "...In Test cricket, Kohli has amassed 29 centuries,     │ │
│   │ placing him among the top run-scorers in history..."     │ │
│   └──────────────────────────────────────────────────────────┘ │
│   ┌──────────────────────────────────────────────────────────┐ │
│   │ Chunk 3 | Score: 0.71 | Source: Virat Kohli              │ │
│   │ "...His 72nd international century came against..."      │ │
│   └──────────────────────────────────────────────────────────┘ │
│   [Show 2 more chunks...]                                       │
│                                                                  │
│ ▼ Generation                                                    │
│   Model: gemini-1.5-flash                                       │
│   Temperature: 0.3                                              │
│   Input tokens: 1,847                                           │
│   Output tokens: 89                                             │
│   Generation time: 1.2s                                         │
│                                                                  │
│ ▼ System Prompt (click to expand)                               │
│   [Collapsed by default - shows full prompt when expanded]      │
│                                                                  │
│ ▼ Timing Summary                                                │
│   Total: 1.52s                                                  │
│   ├─ Embedding: 124ms                                           │
│   ├─ Retrieval: 45ms                                            │
│   ├─ Generation: 1,247ms                                        │
│   └─ Other: 104ms                                               │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

**Debug API Response**:
```json
{
  "answer": "...",
  "sources": [...],
  "debug": {
    "query_analysis": {
      "original_question": "How many centuries has Kohli scored?",
      "is_cricket_related": true,
      "embedding_time_ms": 124
    },
    "retrieval": {
      "num_chunks": 5,
      "retrieval_time_ms": 45,
      "chunks": [
        {
          "chunk_id": "vk_chunk_23",
          "source_title": "Virat Kohli",
          "source_url": "https://en.wikipedia.org/wiki/Virat_Kohli",
          "similarity_score": 0.89,
          "text": "...Kohli has scored 43 centuries in One Day International cricket...",
          "text_preview": "...43 centuries in One Day International..."
        },
        // ... more chunks
      ]
    },
    "generation": {
      "model": "gemini-1.5-flash",
      "temperature": 0.3,
      "input_tokens": 1847,
      "output_tokens": 89,
      "generation_time_ms": 1247
    },
    "system_prompt": "You are Cricket Hero...",
    "timing": {
      "total_ms": 1520,
      "breakdown": {
        "embedding": 124,
        "retrieval": 45,
        "generation": 1247,
        "other": 104
      }
    }
  }
}
```

---

## API Specification

### POST /api/chat

Send a question, receive answer with debug info.

**Request**:
```json
{
  "question": "How many centuries has Kohli scored?",
  "include_debug": true
}
```

**Response**: See Debug API Response above.

### POST /api/index

Index a Wikipedia page.

**Request**:
```json
{
  "url": "https://en.wikipedia.org/wiki/Virat_Kohli"
}
```

**Response**:
```json
{
  "success": true,
  "page_id": "virat_kohli",
  "title": "Virat Kohli",
  "num_chunks": 47,
  "message": "Successfully indexed 'Virat Kohli' (47 chunks)"
}
```

**Error Response** (non-cricket page):
```json
{
  "success": false,
  "error": "This page doesn't appear to be about cricket. Cricket Hero only indexes cricket-related Wikipedia pages.",
  "validation_details": {
    "url_valid": true,
    "is_wikipedia": true,
    "cricket_keywords_found": 0,
    "sample_content": "Albert Einstein was a German-born theoretical physicist..."
  }
}
```

### GET /api/pages

List all indexed pages.

**Response**:
```json
{
  "pages": [
    {
      "page_id": "virat_kohli",
      "title": "Virat Kohli",
      "url": "https://en.wikipedia.org/wiki/Virat_Kohli",
      "num_chunks": 47,
      "indexed_at": "2026-01-28T10:30:00Z"
    },
    // ... more pages
  ],
  "total_chunks": 227
}
```

### DELETE /api/pages/{page_id}

Remove an indexed page.

**Response**:
```json
{
  "success": true,
  "message": "Removed 'Virat Kohli' and 47 chunks"
}
```

---

## Pre-loaded Content (for Workshop)

Index these pages before the workshop so participants have content to query:

1. **Players**:
   - Sachin Tendulkar
   - Virat Kohli
   - MS Dhoni
   - Rohit Sharma
   - Jasprit Bumrah

2. **Teams**:
   - India national cricket team
   - Mumbai Indians

3. **Events**:
   - 2011 Cricket World Cup
   - 2023 Cricket World Cup

4. **Misc**:
   - Indian Premier League

This gives ~10 pages with varied content for testing retrieval, comparisons, etc.

---

## Configuration

Create a `.env` file or config for:

```env
# LLM Provider
GOOGLE_API_KEY=your_gemini_api_key
# Or: OPENAI_API_KEY=your_openai_api_key

# Model settings
EMBEDDING_MODEL=models/embedding-001
GENERATION_MODEL=gemini-1.5-flash
TEMPERATURE=0.3

# Retrieval settings
CHUNK_SIZE=600
CHUNK_OVERLAP=100
TOP_K_CHUNKS=5

# Server
HOST=0.0.0.0
PORT=8000
```

---

## Testing Scenarios for QA Workshop

The app should be designed to demonstrate these failure modes:

### 1. Hallucination Testing
- Ask about stats not in the indexed pages
- Ask for comparisons when only one player is indexed

### 2. Retrieval Failures
- Ask questions where answer is in document but retrieval misses it
- Ask questions that match wrong chunks (keyword overlap)

### 3. Boundary Testing
- Non-cricket questions (should refuse)
- Cricket-adjacent questions (IPL franchise valuations)
- Ambiguous player names ("Sharma", "Pathan")

### 4. Multi-document Questions
- "Compare Kohli and Tendulkar's centuries" (needs both pages)
- "Who scored more runs in the 2011 World Cup?"

---

## Development Notes

### Keep It Simple
- Single Python file for backend is fine
- Single HTML file for frontend is fine
- Focus on clarity over elegance—this is a teaching tool

### Error Handling
- Always return JSON errors
- Include helpful messages for debugging
- Don't crash on bad input

### Performance
- Should handle 15 concurrent users
- Responses should be <3 seconds
- Index operations can be slower (5-10 seconds is fine)

### Logging
- Log all queries and responses (useful for error analysis exercise)
- Include timestamps
- Can export as JSON for analysis

---

## File Structure (Suggested)

```
cricket-hero/
├── app.py                 # FastAPI backend
├── rag.py                 # RAG pipeline logic
├── wikipedia.py           # Wikipedia scraping/parsing
├── static/
│   └── index.html         # Frontend (single file)
├── data/
│   ├── chroma/            # Vector database files
│   └── metadata.db        # SQLite metadata
├── .env                   # Configuration
├── requirements.txt       # Python dependencies
└── README.md              # Setup instructions
```

---

## Setup Instructions (for README)

```bash
# 1. Clone and setup
cd cricket-hero
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt

# 2. Configure
cp .env.example .env
# Edit .env and add your GOOGLE_API_KEY

# 3. Run
python app.py

# 4. Expose via ngrok
ngrok http 8000

# 5. Share the ngrok URL with participants
```

---

## Dependencies (requirements.txt)

```
fastapi>=0.109.0
uvicorn>=0.27.0
langchain>=0.1.0
langchain-google-genai>=0.0.6
chromadb>=0.4.22
beautifulsoup4>=4.12.0
wikipedia-api>=0.6.0
python-dotenv>=1.0.0
pydantic>=2.5.0
```
