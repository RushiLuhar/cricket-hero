"""Chat router for Q&A endpoint."""

from fastapi import APIRouter, HTTPException

from app.models import ChatRequest, ChatResponse
from app.rag import get_rag_pipeline

router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest) -> ChatResponse:
    """Process a chat question and return an answer with sources."""
    try:
        rag = get_rag_pipeline()
        response = await rag.query(
            question=request.question,
            include_debug=request.include_debug,
        )
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
