"""Downloading one open data file, whole or not at all."""

from __future__ import annotations

import asyncio
import os
from pathlib import Path

import httpx

from openweer.knmi._security import assert_open_data_url

DOWNLOAD_LIMIT_S = 240.0


async def fetch_file(http: httpx.AsyncClient, url: str, target: Path, *, largest: int) -> bool:
    """Save `url` as `target`. False when there is no such file (yet).

    Raises on any other failure, and on a file of more than `largest` bytes.
    """
    async with (
        asyncio.timeout(DOWNLOAD_LIMIT_S),
        http.stream("GET", assert_open_data_url(url), follow_redirects=False) as response,
    ):
        if response.status_code == httpx.codes.NOT_FOUND:
            return False
        response.raise_for_status()
        await _save(response, target, largest)
    return True


async def fetch_bytes(http: httpx.AsyncClient, url: str, *, largest: int) -> bytes:
    """The content of `url`, for what is read at once and not kept."""
    content = bytearray()
    async with (
        asyncio.timeout(DOWNLOAD_LIMIT_S),
        http.stream("GET", assert_open_data_url(url), follow_redirects=False) as response,
    ):
        response.raise_for_status()
        async for chunk in response.aiter_bytes():
            content += chunk
            if len(content) > largest:
                raise ValueError(f"file is larger than {largest} bytes")
    return bytes(content)


async def _save(response: httpx.Response, target: Path, largest: int) -> None:
    """Under a temporary name until complete, so nobody reads half a file."""
    target.parent.mkdir(parents=True, exist_ok=True)
    partial = target.with_name(f"{target.name}.{os.getpid()}.part")
    size = 0
    try:
        with partial.open("wb") as out:
            async for chunk in response.aiter_bytes():
                size += len(chunk)
                if size > largest:
                    raise ValueError(f"file is larger than {largest} bytes")
                out.write(chunk)
        expected = response.headers.get("content-length")
        if expected is not None and size != int(expected):
            raise ValueError(f"file is cut off: {size} of {expected} bytes")
        os.replace(partial, target)
    finally:
        partial.unlink(missing_ok=True)


__all__ = ["DOWNLOAD_LIMIT_S", "fetch_bytes", "fetch_file"]
