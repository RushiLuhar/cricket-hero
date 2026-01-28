"""Pydantic models for API request/response schemas."""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field, HttpUrl


# Chat Models
class ChatRequest(BaseModel):
    """Request body for chat endpoint."""

    question: str = Field(..., min_length=1, max_length=1000)
    include_debug: bool = False


class SourceChunk(BaseModel):
    """A retrieved chunk with metadata."""

    content: str
    page_title: str
    page_url: str
    similarity_score: float


class ChatResponse(BaseModel):
    """Response from chat endpoint."""

    answer: str
    sources: list[SourceChunk]
    debug: Optional["DebugInfo"] = None


# Index Models
class IndexRequest(BaseModel):
    """Request body for index endpoint."""

    url: HttpUrl


class IndexResponse(BaseModel):
    """Response from index endpoint."""

    success: bool
    message: str
    page_id: Optional[str] = None
    title: Optional[str] = None
    num_chunks: Optional[int] = None


# Pages Models
class PageInfo(BaseModel):
    """Information about an indexed page."""

    page_id: str
    title: str
    url: str
    num_chunks: int
    indexed_at: datetime


class PagesResponse(BaseModel):
    """Response from pages list endpoint."""

    pages: list[PageInfo]
    total: int


class DeleteResponse(BaseModel):
    """Response from page delete endpoint."""

    success: bool
    message: str


# Debug Models
class QueryAnalysis(BaseModel):
    """Analysis of the user's query."""

    original_query: str
    is_cricket_related: bool


class RetrievedChunk(BaseModel):
    """A chunk retrieved from the vector store."""

    content: str
    page_title: str
    page_url: str
    similarity_score: float


class RetrievalInfo(BaseModel):
    """Information about the retrieval step."""

    num_chunks_retrieved: int
    chunks: list[RetrievedChunk]


class GenerationInfo(BaseModel):
    """Information about the generation step."""

    model: str
    temperature: float
    prompt_tokens: Optional[int] = None
    completion_tokens: Optional[int] = None
    system_prompt: str


class TimingInfo(BaseModel):
    """Timing breakdown for the RAG pipeline."""

    retrieval_ms: float
    generation_ms: float
    total_ms: float


class DebugInfo(BaseModel):
    """Complete debug information for the RAG pipeline."""

    query_analysis: QueryAnalysis
    retrieval: RetrievalInfo
    generation: GenerationInfo
    timing: TimingInfo


# Update forward references
ChatResponse.model_rebuild()
