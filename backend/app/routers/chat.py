"""Chat router for Q&A endpoint."""

import logging

from fastapi import APIRouter

from app.exceptions import AIRateLimitError, AIServiceError, NoContentError, classify_exception
from app.models import ChatRequest, ChatResponse
from app.rag import get_rag_pipeline

logger = logging.getLogger("cricket-hero.api.chat")

router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest) -> ChatResponse:
    """Process a chat question and return an answer with sources."""
    logger.info(f"Chat request: \"{request.question[:80]}{'...' if len(request.question) > 80 else ''}\"")

    try:
        rag = get_rag_pipeline()

        # Check if there's any content indexed
        if rag.get_collection_count() == 0:
            raise NoContentError()

        response = await rag.query(
            question=request.question,
            include_debug=request.include_debug,
        )
        logger.info(f"Chat response: {len(response.sources)} sources, {len(response.answer)} chars")
        return response

    except (AIRateLimitError, AIServiceError, NoContentError):
        raise
    except Exception as e:
        logger.error(f"Chat error: {type(e).__name__}: {e}")
        raise classify_exception(e)
