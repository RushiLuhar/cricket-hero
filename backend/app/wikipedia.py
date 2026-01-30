"""Wikipedia fetching and processing utilities."""

import hashlib
import logging
import re
from typing import Optional
from urllib.parse import unquote, urlparse

import httpx
from bs4 import BeautifulSoup
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.config import settings

logger = logging.getLogger("cricket-hero.wikipedia")


# Cricket-related keywords for validation
CRICKET_KEYWORDS = [
    "cricket",
    "cricketer",
    "batsman",
    "batter",
    "bowler",
    "wicket",
    "test match",
    "one day international",
    "odi",
    "t20",
    "twenty20",
    "ipl",
    "indian premier league",
    "world cup",
    "ashes",
    "innings",
    "century",
    "centuries",
    "runs",
    "bcci",
    "icc",
    "international cricket council",
    "mumbai indians",
    "chennai super kings",
    "royal challengers",
    "kolkata knight riders",
    "delhi capitals",
    "rajasthan royals",
    "sunrisers hyderabad",
    "punjab kings",
    "lucknow super giants",
    "gujarat titans",
    "first-class cricket",
    "domestic cricket",
    "ranji trophy",
    "cricket team",
    "cricket board",
]


def is_valid_wikipedia_url(url: str) -> bool:
    """Check if the URL is a valid Wikipedia article URL."""
    parsed = urlparse(str(url))
    is_valid = (
        parsed.netloc.endswith("wikipedia.org")
        and "/wiki/" in parsed.path
        and not any(
            prefix in parsed.path
            for prefix in ["/wiki/Special:", "/wiki/Talk:", "/wiki/User:"]
        )
    )
    logger.debug(f"URL validation: {url} -> {is_valid}")
    return is_valid


def generate_page_id(url: str) -> str:
    """Generate a unique page ID from the URL."""
    return hashlib.md5(str(url).encode()).hexdigest()[:12]


def extract_title_from_url(url: str) -> str:
    """Extract the page title from a Wikipedia URL."""
    parsed = urlparse(str(url))
    path = parsed.path
    if "/wiki/" in path:
        title = path.split("/wiki/")[-1]
        title = unquote(title).replace("_", " ")
        return title
    return "Unknown"


async def fetch_wikipedia_content(url: str) -> tuple[str, str]:
    """Fetch and parse Wikipedia article content.

    Returns:
        Tuple of (title, content)
    """
    logger.info(f"Fetching Wikipedia content from: {url}")

    async with httpx.AsyncClient() as client:
        response = await client.get(
            str(url),
            headers={
                "User-Agent": "CricketHero/1.0 (Educational RAG Application)"
            },
            follow_redirects=True,
        )
        response.raise_for_status()
        logger.info(f"HTTP {response.status_code} - received {len(response.text)} bytes")

    soup = BeautifulSoup(response.text, "lxml")

    # Get title
    title_elem = soup.find("h1", {"id": "firstHeading"})
    title = title_elem.get_text() if title_elem else extract_title_from_url(url)
    logger.info(f"Article title: \"{title}\"")

    # Get main content
    content_div = soup.find("div", {"id": "mw-content-text"})
    if not content_div:
        logger.error("Could not find main content div")
        raise ValueError("Could not find main content")

    # Remove unwanted elements
    for element in content_div.find_all(
        ["table", "sup", "span.mw-editsection", "div.navbox", "div.infobox"]
    ):
        element.decompose()

    # Extract paragraphs
    paragraphs = []
    for p in content_div.find_all("p"):
        text = p.get_text().strip()
        # Clean up whitespace
        text = re.sub(r"\s+", " ", text)
        # Remove citation brackets like [1], [2], etc.
        text = re.sub(r"\[\d+\]", "", text)
        if text and len(text) > 50:  # Skip very short paragraphs
            paragraphs.append(text)

    content = "\n\n".join(paragraphs)
    logger.info(f"Extracted {len(paragraphs)} paragraphs ({len(content)} characters)")
    return title, content


def is_cricket_related(content: str) -> bool:
    """Check if the content is cricket-related."""
    content_lower = content.lower()
    matched_keywords = [kw for kw in CRICKET_KEYWORDS if kw in content_lower]
    matches = len(matched_keywords)
    is_cricket = matches >= 3
    logger.info(f"Cricket keyword check: {matches} matches (need 3+) -> {is_cricket}")
    if matched_keywords:
        logger.debug(f"  Matched keywords: {matched_keywords[:10]}...")
    return is_cricket


def chunk_content(
    content: str, title: str, url: str
) -> list[Document]:
    """Split content into chunks with metadata."""
    logger.info(f"Chunking content (size={settings.chunk_size}, overlap={settings.chunk_overlap})")

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.chunk_size,
        chunk_overlap=settings.chunk_overlap,
        separators=["\n\n", "\n", ". ", " ", ""],
    )

    chunks = splitter.split_text(content)

    documents = [
        Document(
            page_content=chunk,
            metadata={
                "title": title,
                "url": str(url),
                "chunk_index": i,
            },
        )
        for i, chunk in enumerate(chunks)
    ]

    logger.info(f"Created {len(documents)} chunks from {len(content)} characters")
    return documents


async def process_wikipedia_url(
    url: str,
) -> tuple[str, str, list[Document]]:
    """Process a Wikipedia URL and return page_id, title, and documents.

    Raises:
        ValueError: If URL is invalid or content is not cricket-related
    """
    logger.info("=" * 50)
    logger.info(f"Processing Wikipedia URL: {url}")

    if not is_valid_wikipedia_url(url):
        logger.error("Invalid Wikipedia URL")
        raise ValueError(
            "Invalid Wikipedia URL. Please provide a valid Wikipedia article URL."
        )

    page_id = generate_page_id(url)
    logger.info(f"Generated page_id: {page_id}")

    title, content = await fetch_wikipedia_content(url)

    if not is_cricket_related(content):
        logger.warning(f"Article '{title}' is not cricket-related")
        raise ValueError(
            f"The article '{title}' does not appear to be about cricket. "
            "Please provide a cricket-related Wikipedia article."
        )

    documents = chunk_content(content, title, str(url))

    if not documents:
        logger.error(f"No content extracted from '{title}'")
        raise ValueError(
            f"Could not extract any content from '{title}'."
        )

    logger.info(f"Successfully processed: {title} ({len(documents)} chunks)")
    logger.info("=" * 50)
    return page_id, title, documents
