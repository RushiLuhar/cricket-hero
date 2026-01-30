"""RAG Pipeline using LangChain with OpenAI embeddings and Anthropic Claude."""

import logging
import time
from pathlib import Path
from typing import Optional

from langchain_anthropic import ChatAnthropic
from langchain_chroma import Chroma
from langchain_core.documents import Document
from langchain_core.messages import HumanMessage, SystemMessage
from langchain_openai import OpenAIEmbeddings

from app.config import settings
from app.models import (
    ChatResponse,
    DebugInfo,
    GenerationInfo,
    QueryAnalysis,
    RetrievalInfo,
    RetrievedChunk,
    SourceChunk,
    TimingInfo,
)

logger = logging.getLogger("cricket-hero.rag")


SYSTEM_PROMPT = """You are Cricket Hero, a friendly and knowledgeable cricket expert assistant. Your role is to answer questions about cricket using the provided context from Wikipedia articles.

IMPORTANT RULES:
1. ONLY answer questions about cricket (the sport). This includes players, teams, matches, tournaments, statistics, history, rules, and cricket-related topics.
2. If a question is NOT about cricket, politely decline and explain that you only answer cricket-related questions.
3. Base your answers ONLY on the provided context. Do not make up information.
4. If the context doesn't contain enough information to answer the question, say so honestly.
5. Be enthusiastic and engaging - cricket is exciting!
6. When citing statistics or facts, mention which player/team/event they relate to.

Context from indexed Wikipedia articles:
{context}

Remember: Stay focused on cricket and use only the provided context!"""


class RAGPipeline:
    """RAG pipeline for cricket Q&A."""

    def __init__(self):
        """Initialize the RAG pipeline components."""
        logger.info("Initializing RAG pipeline...")

        # Ensure data directory exists
        Path(settings.chroma_path).mkdir(parents=True, exist_ok=True)

        # OpenAI for embeddings
        logger.info(f"Setting up embeddings model: {settings.embedding_model}")
        self.embeddings = OpenAIEmbeddings(
            model=settings.embedding_model,
            openai_api_key=settings.openai_api_key,
        )

        # Anthropic for generation
        logger.info(f"Setting up LLM: {settings.generation_model} (temp={settings.temperature})")
        self.llm = ChatAnthropic(
            model=settings.generation_model,
            temperature=settings.temperature,
            anthropic_api_key=settings.anthropic_api_key,
            max_tokens=settings.max_tokens,
        )

        # ChromaDB with OpenAI embeddings
        logger.info(f"Connecting to ChromaDB at: {settings.chroma_path}")
        self.vectorstore = Chroma(
            persist_directory=settings.chroma_path,
            embedding_function=self.embeddings,
            collection_name="cricket_hero",
        )

        # Log collection stats
        try:
            collection = self.vectorstore._collection
            doc_count = collection.count()
            logger.info(f"ChromaDB connected - {doc_count} documents in collection")
        except Exception as e:
            logger.warning(f"Could not get collection stats: {e}")

        logger.info("RAG pipeline initialized successfully")

    def get_collection_count(self) -> int:
        """Get the number of documents in the vector store."""
        try:
            collection = self.vectorstore._collection
            return collection.count()
        except Exception as e:
            logger.warning(f"Could not get collection count: {e}")
            return 0

    def _is_cricket_related(self, question: str) -> bool:
        """Check if a question is likely cricket-related."""
        cricket_keywords = [
            "cricket",
            "cricketer",
            "batsman",
            "batter",
            "bowler",
            "wicket",
            "runs",
            "century",
            "centuries",
            "test match",
            "odi",
            "t20",
            "ipl",
            "world cup",
            "ashes",
            "innings",
            "over",
            "maiden",
            "boundary",
            "six",
            "four",
            "lbw",
            "caught",
            "stumped",
            "run out",
            "captain",
            "team india",
            "bcci",
            "icc",
            "sachin",
            "tendulkar",
            "virat",
            "kohli",
            "dhoni",
            "rohit",
            "sharma",
            "bumrah",
            "mumbai indians",
            "chennai super kings",
            "rcb",
            "kkr",
            "delhi capitals",
            "rajasthan royals",
            "sunrisers",
            "punjab kings",
            "lucknow",
            "gujarat titans",
        ]
        question_lower = question.lower()
        return any(keyword in question_lower for keyword in cricket_keywords)

    async def add_documents(
        self, documents: list[Document], page_id: str
    ) -> int:
        """Add documents to the vector store."""
        logger.info(f"Adding {len(documents)} documents to vector store (page_id={page_id})")

        # Add page_id to metadata for filtering during deletion
        for doc in documents:
            doc.metadata["page_id"] = page_id

        self.vectorstore.add_documents(documents)
        logger.info(f"Successfully added {len(documents)} documents")
        return len(documents)

    async def delete_documents(self, page_id: str) -> bool:
        """Delete all documents for a given page_id."""
        logger.info(f"Deleting documents for page_id={page_id}")
        try:
            # Get the collection and delete by metadata filter
            collection = self.vectorstore._collection
            collection.delete(where={"page_id": page_id})
            logger.info(f"Successfully deleted documents for page_id={page_id}")
            return True
        except Exception as e:
            logger.error(f"Failed to delete documents: {e}")
            return False

    async def query(
        self, question: str, include_debug: bool = False
    ) -> ChatResponse:
        """Process a question through the RAG pipeline."""
        logger.info("-" * 50)
        logger.info(f"QUERY: \"{question[:100]}{'...' if len(question) > 100 else ''}\"")
        total_start = time.time()

        # Check if cricket-related
        is_cricket = self._is_cricket_related(question)
        logger.info(f"Cricket-related check: {is_cricket}")

        # Retrieval
        logger.info(f"Retrieving top {settings.top_k_chunks} chunks from vector store...")
        retrieval_start = time.time()
        results = self.vectorstore.similarity_search_with_score(
            question, k=settings.top_k_chunks
        )
        retrieval_time = (time.time() - retrieval_start) * 1000
        logger.info(f"Retrieved {len(results)} chunks in {retrieval_time:.1f}ms")

        # Build context and sources
        context_parts = []
        sources = []
        retrieved_chunks = []

        for i, (doc, score) in enumerate(results):
            # Convert distance to similarity (ChromaDB returns L2 distance)
            similarity = 1 / (1 + score)

            title = doc.metadata.get('title', 'Unknown')
            logger.info(f"  Chunk {i+1}: [{title}] score={similarity:.3f} ({len(doc.page_content)} chars)")

            context_parts.append(
                f"[From: {title}]\n{doc.page_content}"
            )

            source = SourceChunk(
                content=doc.page_content,
                page_title=title,
                page_url=doc.metadata.get("url", ""),
                similarity_score=similarity,
            )
            sources.append(source)

            if include_debug:
                retrieved_chunks.append(
                    RetrievedChunk(
                        content=doc.page_content,
                        page_title=title,
                        page_url=doc.metadata.get("url", ""),
                        similarity_score=similarity,
                    )
                )

        context = "\n\n---\n\n".join(context_parts) if context_parts else "No relevant context found."
        logger.info(f"Built context with {len(context)} characters")

        # Generation
        logger.info(f"Generating response with {settings.generation_model}...")
        generation_start = time.time()
        system_message = SystemMessage(content=SYSTEM_PROMPT.format(context=context))
        human_message = HumanMessage(content=question)

        response = await self.llm.ainvoke([system_message, human_message])
        generation_time = (time.time() - generation_start) * 1000

        total_time = (time.time() - total_start) * 1000

        # Log token usage
        if response.usage_metadata:
            input_tokens = response.usage_metadata.get("input_tokens", "?")
            output_tokens = response.usage_metadata.get("output_tokens", "?")
            logger.info(f"Generation complete: {input_tokens} input tokens, {output_tokens} output tokens")
        logger.info(f"Generated response in {generation_time:.1f}ms ({len(response.content)} chars)")

        # Build response
        answer = response.content

        # Build debug info if requested
        debug_info: Optional[DebugInfo] = None
        if include_debug:
            debug_info = DebugInfo(
                query_analysis=QueryAnalysis(
                    original_query=question,
                    is_cricket_related=is_cricket,
                ),
                retrieval=RetrievalInfo(
                    num_chunks_retrieved=len(results),
                    chunks=retrieved_chunks,
                ),
                generation=GenerationInfo(
                    model=settings.generation_model,
                    temperature=settings.temperature,
                    prompt_tokens=response.usage_metadata.get("input_tokens") if response.usage_metadata else None,
                    completion_tokens=response.usage_metadata.get("output_tokens") if response.usage_metadata else None,
                    system_prompt=SYSTEM_PROMPT.format(context="[context omitted for brevity]"),
                ),
                timing=TimingInfo(
                    retrieval_ms=round(retrieval_time, 2),
                    generation_ms=round(generation_time, 2),
                    total_ms=round(total_time, 2),
                ),
            )

        logger.info(f"TOTAL: {total_time:.1f}ms (retrieval={retrieval_time:.1f}ms, generation={generation_time:.1f}ms)")
        logger.info("-" * 50)

        return ChatResponse(
            answer=answer,
            sources=sources,
            debug=debug_info,
        )


# Singleton instance
rag_pipeline: Optional[RAGPipeline] = None


def get_rag_pipeline() -> RAGPipeline:
    """Get or create the RAG pipeline singleton."""
    global rag_pipeline
    if rag_pipeline is None:
        logger.info("Creating RAG pipeline singleton...")
        rag_pipeline = RAGPipeline()
    return rag_pipeline
