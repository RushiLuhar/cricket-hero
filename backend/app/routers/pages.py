"""Pages router for listing and managing indexed pages."""

import logging

from fastapi import APIRouter

from app.database import delete_page, get_all_pages, get_page_by_id
from app.exceptions import PageNotFoundError, VectorStoreError, classify_exception
from app.models import DeleteResponse, PagesResponse
from app.rag import get_rag_pipeline

logger = logging.getLogger("cricket-hero.api.pages")

router = APIRouter()


@router.get("/pages", response_model=PagesResponse)
async def list_pages() -> PagesResponse:
    """List all indexed pages."""
    logger.debug("Listing all pages")
    try:
        pages = await get_all_pages()
        logger.debug(f"Returning {len(pages)} pages")
        return PagesResponse(pages=pages, total=len(pages))
    except Exception as e:
        logger.error(f"Failed to list pages: {type(e).__name__}: {e}")
        raise classify_exception(e)


@router.delete("/pages/{page_id}", response_model=DeleteResponse)
async def remove_page(page_id: str) -> DeleteResponse:
    """Delete an indexed page and its vectors."""
    logger.info(f"Delete request for page: {page_id}")

    # Check if page exists
    try:
        page = await get_page_by_id(page_id)
    except Exception as e:
        logger.error(f"Database lookup error: {e}")
        raise classify_exception(e)

    if not page:
        logger.warning(f"Page not found: {page_id}")
        raise PageNotFoundError(page_id)

    logger.info(f"Deleting page: {page.title}")

    try:
        # Delete from vector store
        rag = get_rag_pipeline()
        await rag.delete_documents(page_id)
    except Exception as e:
        logger.error(f"Failed to delete from vector store: {e}")
        raise VectorStoreError(f"Failed to delete vectors: {e}")

    try:
        # Delete from database
        await delete_page(page_id)
    except Exception as e:
        logger.error(f"Failed to delete from database: {e}")
        raise classify_exception(e)

    logger.info(f"Successfully deleted: {page.title}")
    return DeleteResponse(
        success=True,
        message=f"Successfully deleted '{page.title}'.",
    )
