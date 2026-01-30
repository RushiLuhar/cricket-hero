"""FastAPI application entry point."""

import logging
import sys
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.database import close_db, init_db
from app.exceptions import AppException, classify_exception
from app.routers import chat, index, pages

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)-20s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
    stream=sys.stdout,
)
logger = logging.getLogger("cricket-hero")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler."""
    logger.info("=" * 60)
    logger.info("Starting Cricket Hero API...")

    # Startup
    await init_db()
    logger.info("Database initialized")
    logger.info("Application ready to serve requests")
    logger.info("=" * 60)

    yield

    # Shutdown
    logger.info("Shutting down Cricket Hero API...")
    await close_db()


app = FastAPI(
    title="Cricket Hero API",
    description="A RAG-based cricket Q&A API powered by Wikipedia",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware for frontend
# Configure allowed origins from settings (comma-separated or "*" for all)
cors_origins = (
    ["*"] if settings.cors_origins == "*"
    else [origin.strip() for origin in settings.cors_origins.split(",")]
)
logger.info(f"CORS allowed origins: {cors_origins}")

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True if settings.cors_origins != "*" else False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def log_requests(request: Request, call_next):
    """Log all incoming requests."""
    start_time = time.time()

    # Log request
    logger.info(f"→ {request.method} {request.url.path}")

    response = await call_next(request)

    # Log response
    duration_ms = (time.time() - start_time) * 1000
    logger.info(
        f"← {request.method} {request.url.path} | {response.status_code} | {duration_ms:.1f}ms"
    )

    return response


# Global exception handlers
@app.exception_handler(AppException)
async def app_exception_handler(request: Request, exc: AppException):
    """Handle application-specific exceptions with user-friendly messages."""
    logger.error(f"AppException [{exc.code}]: {exc.message}")
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": exc.code.value,
            "detail": exc.user_message,
        },
    )


@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    """Handle unexpected exceptions and convert to user-friendly messages."""
    logger.error(f"Unhandled exception: {type(exc).__name__}: {exc}")
    app_exc = classify_exception(exc)
    return JSONResponse(
        status_code=app_exc.status_code,
        content={
            "error": app_exc.code.value,
            "detail": app_exc.user_message,
        },
    )


# Include routers
app.include_router(chat.router, prefix="/api", tags=["chat"])
app.include_router(index.router, prefix="/api", tags=["index"])
app.include_router(pages.router, prefix="/api", tags=["pages"])


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    logger.debug("Health check requested")
    return {"status": "ok", "service": "cricket-hero"}
