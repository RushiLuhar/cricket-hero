"""Custom exceptions with user-friendly error messages."""

from enum import Enum
from typing import Optional


class ErrorCode(str, Enum):
    """Error codes for categorizing exceptions."""

    # Client errors (4xx)
    INVALID_URL = "INVALID_URL"
    PAGE_NOT_FOUND = "PAGE_NOT_FOUND"
    PAGE_ALREADY_INDEXED = "PAGE_ALREADY_INDEXED"
    INVALID_QUESTION = "INVALID_QUESTION"

    # Server errors (5xx)
    DATABASE_ERROR = "DATABASE_ERROR"
    DATABASE_BUSY = "DATABASE_BUSY"
    VECTOR_STORE_ERROR = "VECTOR_STORE_ERROR"
    WIKIPEDIA_FETCH_ERROR = "WIKIPEDIA_FETCH_ERROR"
    AI_SERVICE_ERROR = "AI_SERVICE_ERROR"
    AI_RATE_LIMIT = "AI_RATE_LIMIT"
    INTERNAL_ERROR = "INTERNAL_ERROR"


class AppException(Exception):
    """Base exception for the application with user-friendly messages."""

    def __init__(
        self,
        code: ErrorCode,
        message: str,
        user_message: Optional[str] = None,
        status_code: int = 500,
    ):
        self.code = code
        self.message = message
        self.user_message = user_message or message
        self.status_code = status_code
        super().__init__(self.message)


# Database Exceptions
class DatabaseError(AppException):
    """Database operation failed."""

    def __init__(self, message: str = "Database operation failed"):
        super().__init__(
            code=ErrorCode.DATABASE_ERROR,
            message=message,
            user_message="A database error occurred. Please try again.",
            status_code=500,
        )


class DatabaseBusyError(AppException):
    """Database is locked due to concurrent access."""

    def __init__(self, message: str = "Database is busy"):
        super().__init__(
            code=ErrorCode.DATABASE_BUSY,
            message=message,
            user_message="The system is busy processing other requests. Please try again in a moment.",
            status_code=503,
        )


# Wikipedia Exceptions
class WikipediaFetchError(AppException):
    """Failed to fetch or parse Wikipedia page."""

    def __init__(self, message: str, url: Optional[str] = None):
        user_msg = "Failed to fetch the Wikipedia page. Please check the URL and try again."
        if url:
            user_msg = f"Failed to fetch Wikipedia page: {url}. Please verify it's a valid Wikipedia article."
        super().__init__(
            code=ErrorCode.WIKIPEDIA_FETCH_ERROR,
            message=message,
            user_message=user_msg,
            status_code=400,
        )


class InvalidUrlError(AppException):
    """The provided URL is invalid."""

    def __init__(self, message: str = "Invalid URL provided"):
        super().__init__(
            code=ErrorCode.INVALID_URL,
            message=message,
            user_message="Please provide a valid Wikipedia URL (e.g., https://en.wikipedia.org/wiki/...).",
            status_code=400,
        )


# AI Service Exceptions
class AIServiceError(AppException):
    """AI service (OpenAI/Anthropic) operation failed."""

    def __init__(self, message: str, service: str = "AI"):
        super().__init__(
            code=ErrorCode.AI_SERVICE_ERROR,
            message=message,
            user_message=f"The {service} service is temporarily unavailable. Please try again later.",
            status_code=503,
        )


class AIRateLimitError(AppException):
    """AI service rate limit exceeded."""

    def __init__(self, message: str = "Rate limit exceeded"):
        super().__init__(
            code=ErrorCode.AI_RATE_LIMIT,
            message=message,
            user_message="Too many requests. Please wait a moment before trying again.",
            status_code=429,
        )


# Vector Store Exceptions
class VectorStoreError(AppException):
    """Vector store operation failed."""

    def __init__(self, message: str = "Vector store operation failed"):
        super().__init__(
            code=ErrorCode.VECTOR_STORE_ERROR,
            message=message,
            user_message="Failed to process documents. Please try again.",
            status_code=500,
        )


# Page Exceptions
class PageNotFoundError(AppException):
    """Requested page was not found."""

    def __init__(self, page_id: str):
        super().__init__(
            code=ErrorCode.PAGE_NOT_FOUND,
            message=f"Page not found: {page_id}",
            user_message="The requested page was not found.",
            status_code=404,
        )


# Chat Exceptions
class NoContentError(AppException):
    """No content available to answer the question."""

    def __init__(self):
        super().__init__(
            code=ErrorCode.INTERNAL_ERROR,
            message="No indexed content available",
            user_message="No cricket content has been indexed yet. Please add some Wikipedia pages first.",
            status_code=400,
        )


def classify_exception(e: Exception) -> AppException:
    """Convert unknown exceptions to appropriate AppException types."""
    error_str = str(e).lower()

    # Check for rate limit errors
    if "rate" in error_str and "limit" in error_str:
        return AIRateLimitError(str(e))

    # Check for API key errors
    if "api" in error_str and ("key" in error_str or "auth" in error_str):
        return AIServiceError(str(e), "AI")

    # Check for timeout errors
    if "timeout" in error_str or "timed out" in error_str:
        return AIServiceError(str(e), "external service")

    # Check for connection errors
    if "connection" in error_str or "connect" in error_str:
        return AIServiceError(str(e), "external service")

    # Check for database errors
    if "database" in error_str or "sqlite" in error_str:
        if "locked" in error_str or "busy" in error_str:
            return DatabaseBusyError(str(e))
        return DatabaseError(str(e))

    # Default to generic error
    return AppException(
        code=ErrorCode.INTERNAL_ERROR,
        message=str(e),
        user_message="An unexpected error occurred. Please try again.",
        status_code=500,
    )
