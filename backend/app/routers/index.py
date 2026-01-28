"""Index router for Wikipedia page indexing."""

from fastapi import APIRouter, HTTPException

from app.database import add_page, get_page_by_url
from app.models import IndexRequest, IndexResponse
from app.rag import get_rag_pipeline
from app.wikipedia import process_wikipedia_url

router = APIRouter()


@router.post("/index", response_model=IndexResponse)
async def index_page(request: IndexRequest) -> IndexResponse:
    """Index a Wikipedia page for RAG retrieval."""
    url = str(request.url)

    # Check if already indexed
    existing = await get_page_by_url(url)
    if existing:
        return IndexResponse(
            success=False,
            message=f"Page '{existing.title}' is already indexed.",
            page_id=existing.page_id,
            title=existing.title,
            num_chunks=existing.num_chunks,
        )

    try:
        # Process Wikipedia URL
        page_id, title, documents = await process_wikipedia_url(url)

        # Add to vector store
        rag = get_rag_pipeline()
        num_chunks = await rag.add_documents(documents, page_id)

        # Add to database
        await add_page(page_id, title, url, num_chunks)

        return IndexResponse(
            success=True,
            message=f"Successfully indexed '{title}' with {num_chunks} chunks.",
            page_id=page_id,
            title=title,
            num_chunks=num_chunks,
        )

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to index page: {str(e)}")
