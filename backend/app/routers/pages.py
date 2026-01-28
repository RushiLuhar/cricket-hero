"""Pages router for listing and managing indexed pages."""

from fastapi import APIRouter, HTTPException

from app.database import delete_page, get_all_pages, get_page_by_id
from app.models import DeleteResponse, PagesResponse
from app.rag import get_rag_pipeline

router = APIRouter()


@router.get("/pages", response_model=PagesResponse)
async def list_pages() -> PagesResponse:
    """List all indexed pages."""
    pages = await get_all_pages()
    return PagesResponse(pages=pages, total=len(pages))


@router.delete("/pages/{page_id}", response_model=DeleteResponse)
async def remove_page(page_id: str) -> DeleteResponse:
    """Delete an indexed page and its vectors."""
    # Check if page exists
    page = await get_page_by_id(page_id)
    if not page:
        raise HTTPException(status_code=404, detail="Page not found")

    # Delete from vector store
    rag = get_rag_pipeline()
    await rag.delete_documents(page_id)

    # Delete from database
    await delete_page(page_id)

    return DeleteResponse(
        success=True,
        message=f"Successfully deleted '{page.title}'.",
    )
