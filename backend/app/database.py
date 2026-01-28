"""SQLite database layer for metadata storage."""

import aiosqlite
from datetime import datetime
from pathlib import Path
from typing import Optional

from app.config import settings
from app.models import PageInfo


def _get_db_path() -> Path:
    """Get the database path, ensuring parent directory exists."""
    db_path = Path(settings.sqlite_path)
    db_path.parent.mkdir(parents=True, exist_ok=True)
    return db_path


async def init_db() -> None:
    """Initialize the database schema."""
    async with aiosqlite.connect(_get_db_path()) as db:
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


async def add_page(
    page_id: str, title: str, url: str, num_chunks: int
) -> PageInfo:
    """Add a new indexed page to the database."""
    indexed_at = datetime.utcnow()
    async with aiosqlite.connect(_get_db_path()) as db:
        await db.execute(
            """
            INSERT INTO indexed_pages (page_id, title, url, num_chunks, indexed_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (page_id, title, url, num_chunks, indexed_at),
        )
        await db.commit()
    return PageInfo(
        page_id=page_id,
        title=title,
        url=url,
        num_chunks=num_chunks,
        indexed_at=indexed_at,
    )


async def get_page_by_url(url: str) -> Optional[PageInfo]:
    """Get a page by its URL."""
    async with aiosqlite.connect(_get_db_path()) as db:
        db.row_factory = aiosqlite.Row
        async with db.execute(
            "SELECT * FROM indexed_pages WHERE url = ?", (url,)
        ) as cursor:
            row = await cursor.fetchone()
            if row:
                return PageInfo(
                    page_id=row["page_id"],
                    title=row["title"],
                    url=row["url"],
                    num_chunks=row["num_chunks"],
                    indexed_at=row["indexed_at"],
                )
    return None


async def get_page_by_id(page_id: str) -> Optional[PageInfo]:
    """Get a page by its ID."""
    async with aiosqlite.connect(_get_db_path()) as db:
        db.row_factory = aiosqlite.Row
        async with db.execute(
            "SELECT * FROM indexed_pages WHERE page_id = ?", (page_id,)
        ) as cursor:
            row = await cursor.fetchone()
            if row:
                return PageInfo(
                    page_id=row["page_id"],
                    title=row["title"],
                    url=row["url"],
                    num_chunks=row["num_chunks"],
                    indexed_at=row["indexed_at"],
                )
    return None


async def get_all_pages() -> list[PageInfo]:
    """Get all indexed pages."""
    async with aiosqlite.connect(_get_db_path()) as db:
        db.row_factory = aiosqlite.Row
        async with db.execute(
            "SELECT * FROM indexed_pages ORDER BY indexed_at DESC"
        ) as cursor:
            rows = await cursor.fetchall()
            return [
                PageInfo(
                    page_id=row["page_id"],
                    title=row["title"],
                    url=row["url"],
                    num_chunks=row["num_chunks"],
                    indexed_at=row["indexed_at"],
                )
                for row in rows
            ]


async def delete_page(page_id: str) -> bool:
    """Delete a page by its ID. Returns True if deleted, False if not found."""
    async with aiosqlite.connect(_get_db_path()) as db:
        cursor = await db.execute(
            "DELETE FROM indexed_pages WHERE page_id = ?", (page_id,)
        )
        await db.commit()
        return cursor.rowcount > 0
