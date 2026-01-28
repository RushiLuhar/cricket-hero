#!/usr/bin/env python3
"""Script to preload cricket Wikipedia pages into the index."""

import httpx
import time

BASE_URL = "http://localhost:8000"

CRICKET_PAGES = [
    # Players
    "https://en.wikipedia.org/wiki/Sachin_Tendulkar",
    "https://en.wikipedia.org/wiki/Virat_Kohli",
    "https://en.wikipedia.org/wiki/MS_Dhoni",
    "https://en.wikipedia.org/wiki/Rohit_Sharma",
    "https://en.wikipedia.org/wiki/Jasprit_Bumrah",
    # Teams
    "https://en.wikipedia.org/wiki/India_national_cricket_team",
    "https://en.wikipedia.org/wiki/Mumbai_Indians",
    # Events
    "https://en.wikipedia.org/wiki/2011_Cricket_World_Cup",
    "https://en.wikipedia.org/wiki/2023_Cricket_World_Cup",
    # Misc
    "https://en.wikipedia.org/wiki/Indian_Premier_League",
]


def main():
    print("Cricket Hero - Page Preloader")
    print("=" * 40)

    # Check if backend is running
    try:
        response = httpx.get(f"{BASE_URL}/health", timeout=5)
        response.raise_for_status()
        print("Backend is running!")
    except Exception as e:
        print(f"Error: Backend not available at {BASE_URL}")
        print(f"Please start the backend first: docker-compose up backend")
        return

    print(f"\nIndexing {len(CRICKET_PAGES)} pages...\n")

    success_count = 0
    for i, url in enumerate(CRICKET_PAGES, 1):
        print(f"[{i}/{len(CRICKET_PAGES)}] Indexing: {url.split('/')[-1].replace('_', ' ')}")

        try:
            response = httpx.post(
                f"{BASE_URL}/api/index",
                json={"url": url},
                timeout=60,
            )
            result = response.json()

            if response.status_code == 200:
                if result.get("success"):
                    print(f"  -> Success: {result.get('num_chunks', 0)} chunks")
                    success_count += 1
                else:
                    print(f"  -> Already indexed: {result.get('title', 'Unknown')}")
                    success_count += 1
            else:
                print(f"  -> Error: {result.get('detail', 'Unknown error')}")

        except Exception as e:
            print(f"  -> Error: {str(e)}")

        # Small delay to avoid overwhelming the API
        time.sleep(1)

    print("\n" + "=" * 40)
    print(f"Completed: {success_count}/{len(CRICKET_PAGES)} pages indexed")
    print("\nYou can now ask questions about cricket!")


if __name__ == "__main__":
    main()
