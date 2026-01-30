"""SQLite database layer for metadata storage with connection pooling."""

import asyncio
import logging
from contextlib import asynccontextmanager
from datetime import datetime
from pathlib import Path
from typing import Optional

import aiosqlite

from app.config import settings
from app.models import PageInfo

logger = logging.getLogger("cricket-hero.database")

# Connection pool settings
_db_lock = asyncio.Lock()
_connection: Optional[aiosqlite.Connection] = None


def _get_db_path() -> Path:
    """Get the database path, ensuring parent directory exists."""
    db_path = Path(settings.sqlite_path)
    db_path.parent.mkdir(parents=True, exist_ok=True)
    return db_path


async def _get_connection() -> aiosqlite.Connection:
    """Get or create a shared database connection with WAL mode."""
    global _connection

    async with _db_lock:
        if _connection is None:
            db_path = _get_db_path()
            logger.info(f"Creating database connection to: {db_path}")
            _connection = await aiosqlite.connect(db_path)

            # Enable WAL mode for better concurrent read/write access
            await _connection.execute("PRAGMA journal_mode=WAL")
            # Set busy timeout to 30 seconds to handle concurrent access
            await _connection.execute("PRAGMA busy_timeout=30000")
            # Enable foreign keys
            await _connection.execute("PRAGMA foreign_keys=ON")

            logger.info("Database connection established with WAL mode")

        return _connection


@asynccontextmanager
async def get_db():
    """Context manager for database access with automatic error handling."""
    conn = await _get_connection()
    try:
        yield conn
    except aiosqlite.OperationalError as e:
        if "locked" in str(e).lower():
            logger.warning(f"Database locked, retrying: {e}")
            raise DatabaseBusyError("Database is busy, please try again") from e
        raise


class DatabaseBusyError(Exception):
    """Raised when the database is locked due to concurrent access."""
    pass


async def init_db() -> None:
    """Initialize the database schema with WAL mode enabled."""
    db_path = _get_db_path()
    logger.info(f"Initializing database at: {db_path}")

    async with get_db() as db:
        await db.execute("""
            CREATE TABLE IF NOT EXISTS indexed_pages (
                page_id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                url TEXT NOT NULL UNIQUE,
                num_chunks INTEGER NOT NULL,
                indexed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
        """)
        await db.commit()

    logger.info("Database schema initialized with WAL mode")


async def close_db() -> None:
    """Close the database connection."""
    global _connection

    async with _db_lock:
        if _connection is not None:
            await _connection.close()
            _connection = None
            logger.info("Database connection closed")


async def add_page(
    page_id: str, title: str, url: str, num_chunks: int
) -> PageInfo:
    """Add a new indexed page to the database."""
    logger.info(f"Adding page to database: {title} (page_id={page_id}, chunks={num_chunks})")
    indexed_at = datetime.utcnow()

    async with get_db() as db:
        await db.execute(
            """
            INSERT INTO indexed_pages (page_id, title, url, num_chunks, indexed_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (page_id, title, url, num_chunks, indexed_at),
        )
        await db.commit()

    logger.info(f"Page added successfully: {page_id}")
    return PageInfo(
        page_id=page_id,
        title=title,
        url=url,
        num_chunks=num_chunks,
        indexed_at=indexed_at,
    )


async def get_page_by_url(url: str) -> Optional[PageInfo]:
    """Get a page by its URL."""
    logger.debug(f"Looking up page by URL: {url}")

    async with get_db() as db:
        db.row_factory = aiosqlite.Row
        async with db.execute(
            "SELECT * FROM indexed_pages WHERE url = ?", (url,)
        ) as cursor:
            row = await cursor.fetchone()
            if row:
                logger.debug(f"Found page: {row['title']}")
                return PageInfo(
                    page_id=row["page_id"],
                    title=row["title"],
                    url=row["url"],
                    num_chunks=row["num_chunks"],
                    indexed_at=row["indexed_at"],
                )

    logger.debug("Page not found")
    return None


async def get_page_by_id(page_id: str) -> Optional[PageInfo]:
    """Get a page by its ID."""
    logger.debug(f"Looking up page by ID: {page_id}")

    async with get_db() as db:
        db.row_factory = aiosqlite.Row
        async with db.execute(
            "SELECT * FROM indexed_pages WHERE page_id = ?", (page_id,)
        ) as cursor:
            row = await cursor.fetchone()
            if row:
                logger.debug(f"Found page: {row['title']}")
                return PageInfo(
                    page_id=row["page_id"],
                    title=row["title"],
                    url=row["url"],
                    num_chunks=row["num_chunks"],
                    indexed_at=row["indexed_at"],
                )

    logger.debug("Page not found")
    return None


async def get_all_pages() -> list[PageInfo]:
    """Get all indexed pages."""
    logger.debug("Fetching all indexed pages")

    async with get_db() as db:
        db.row_factory = aiosqlite.Row
        async with db.execute(
            "SELECT * FROM indexed_pages ORDER BY indexed_at DESC"
        ) as cursor:
            rows = await cursor.fetchall()
            pages = [
                PageInfo(
                    page_id=row["page_id"],
                    title=row["title"],
                    url=row["url"],
                    num_chunks=row["num_chunks"],
                    indexed_at=row["indexed_at"],
                )
                for row in rows
            ]
            logger.debug(f"Found {len(pages)} indexed pages")
            return pages


async def delete_page(page_id: str) -> bool:
    """Delete a page by its ID. Returns True if deleted, False if not found."""
    logger.info(f"Deleting page from database: {page_id}")

    async with get_db() as db:
        cursor = await db.execute(
            "DELETE FROM indexed_pages WHERE page_id = ?", (page_id,)
        )
        await db.commit()
        deleted = cursor.rowcount > 0
        if deleted:
            logger.info(f"Page deleted: {page_id}")
        else:
            logger.warning(f"Page not found for deletion: {page_id}")
        return deleted
