"""Index router for Wikipedia page indexing."""

import logging

from fastapi import APIRouter

from app.database import add_page, get_page_by_url
from app.exceptions import (
    DatabaseBusyError,
    InvalidUrlError,
    VectorStoreError,
    WikipediaFetchError,
    classify_exception,
)
from app.models import IndexRequest, IndexResponse
from app.rag import get_rag_pipeline
from app.wikipedia import process_wikipedia_url

logger = logging.getLogger("cricket-hero.api.index")

router = APIRouter()


@router.post("/index", response_model=IndexResponse)
async def index_page(request: IndexRequest) -> IndexResponse:
    """Index a Wikipedia page for RAG retrieval."""
    url = str(request.url)
    logger.info(f"Index request for URL: {url}")

    # Check if already indexed
    try:
        existing = await get_page_by_url(url)
        if existing:
            logger.info(f"Page already indexed: {existing.title}")
            return IndexResponse(
                success=False,
                message=f"Page '{existing.title}' is already indexed.",
                page_id=existing.page_id,
                title=existing.title,
                num_chunks=existing.num_chunks,
            )
    except Exception as e:
        logger.error(f"Database lookup error: {e}")
        raise classify_exception(e)

    try:
        # Process Wikipedia URL
        page_id, title, documents = await process_wikipedia_url(url)

        # Add to vector store
        rag = get_rag_pipeline()
        num_chunks = await rag.add_documents(documents, page_id)

        # Add to database
        await add_page(page_id, title, url, num_chunks)

        logger.info(f"Successfully indexed: {title} ({num_chunks} chunks)")
        return IndexResponse(
            success=True,
            message=f"Successfully indexed '{title}' with {num_chunks} chunks.",
            page_id=page_id,
            title=title,
            num_chunks=num_chunks,
        )

    except ValueError as e:
        # Validation errors from Wikipedia processing
        error_msg = str(e)
        logger.warning(f"Index validation error: {error_msg}")
        if "wikipedia" in error_msg.lower() or "url" in error_msg.lower():
            raise InvalidUrlError(error_msg)
        raise WikipediaFetchError(error_msg, url)

    except (DatabaseBusyError, VectorStoreError, WikipediaFetchError, InvalidUrlError):
        raise

    except Exception as e:
        logger.error(f"Index error: {type(e).__name__}: {e}")
        raise classify_exception(e)
