"""Fetches each new run of a forecast model once all of it is out, and clears old runs."""

from __future__ import annotations

import asyncio
import shutil
from collections.abc import Callable
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import ClassVar

import httpx

from openweer._logging import get_logger
from openweer.ingest.download import fetch_file

log = get_logger(__name__)

_KEEP = 2
_FILES_AT_ONCE = 4
_LARGEST_FILE = 16 * 1024 * 1024  # a normal one is below 1 MB
_UNFINISHED = ".part"


@dataclass(frozen=True, slots=True)
class ModelFeed:
    """One model: when it runs, and which files we keep of a run."""

    name: str
    every: timedelta
    #: How many runs to look back: a run can take hours to come out.
    look_back: int
    folder: Callable[[Path], Path]
    run_name: Callable[[datetime], str]
    #: Our file name and the address of everything we keep of a run.
    urls: Callable[[datetime], dict[str, str]]
    #: This file comes out last, so without it there is no need to ask further.
    last_file: str
    runs: Callable[[Path], list[Path]]


@dataclass(slots=True)
class ModelRunLoop:
    """Keeps the last runs in the feed's folder, each of them complete."""

    feed: ClassVar[ModelFeed]

    data_dir: Path
    http: httpx.AsyncClient
    interval_s: float = 120.0
    now: Callable[[], datetime] = lambda: datetime.now(UTC)
    folder: Path = field(init=False)

    def __post_init__(self) -> None:
        self.folder = self.feed.folder(self.data_dir)

    async def run(self) -> None:
        """Forever. A failure costs one round, never the ingest worker."""
        while True:
            try:
                await self.tick()
            except Exception:
                log.exception(f"{self.feed.name}.tick_failed")
            await asyncio.sleep(self.interval_s)

    async def tick(self) -> Path | None:
        """Fetch the newest run we do not have yet. Returns its folder, or None."""
        now, feed = self.now(), self.feed
        newest = now - (now - datetime.min.replace(tzinfo=UTC)) % feed.every
        for steps in range(feed.look_back):
            started_at = newest - steps * feed.every
            target = self.folder / feed.run_name(started_at)
            if target.is_dir():
                return None
            if await self._fetch(started_at, target):
                self._prune()
                return target
        return None

    async def _fetch(self, started_at: datetime, target: Path) -> bool:
        """False while the whole run has not been published."""
        work = target.with_name(target.name + _UNFINISHED)
        shutil.rmtree(work, ignore_errors=True)
        urls = self.feed.urls(started_at)
        last = self.feed.last_file
        try:
            if not await self._fetch_file(urls.pop(last), work / last):
                return False
            limit = asyncio.Semaphore(_FILES_AT_ONCE)

            async def one(name: str, url: str) -> bool:
                async with limit:
                    return await self._fetch_file(url, work / name)

            if not all(await asyncio.gather(*(one(*item) for item in urls.items()))):
                return False
            work.rename(target)
        finally:
            shutil.rmtree(work, ignore_errors=True)
        log.info(f"{self.feed.name}.done", run=target.name, files=len(urls) + 1)
        return True

    async def _fetch_file(self, url: str, target: Path) -> bool:
        return await fetch_file(self.http, url, target, largest=_LARGEST_FILE)

    def _prune(self) -> None:
        for old in self.feed.runs(self.folder)[:-_KEEP]:
            shutil.rmtree(old, ignore_errors=True)


__all__ = ["ModelFeed", "ModelRunLoop"]
