"""Fetches a radar composite as it comes out, and clears old files.

DWD and the Met Office have no push messages. A file appears a few minutes after
its analysis time under a name we can work out, so we simply ask for it.
"""

from __future__ import annotations

import asyncio
import time
from collections.abc import Callable
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import ClassVar

import httpx

from openweer._logging import get_logger
from openweer.ingest.download import DOWNLOAD_LIMIT_S, fetch_file

log = get_logger(__name__)

_LOOK_BACK = 4  # files; older ones are of no use to a forecast


@dataclass(frozen=True, slots=True)
class RadarFeed:
    """One composite: where it is published, and how its files are named here."""

    name: str
    cadence: timedelta
    largest_file: int
    folder: Callable[[Path], Path]
    filename: Callable[[datetime], str]
    url: Callable[[datetime], str]
    #: Every file in the folder with its analysis time.
    files: Callable[[Path], list[tuple[datetime, Path]]]


def _now() -> datetime:
    return datetime.now(UTC)


@dataclass(slots=True)
class RadarLoop:
    """Keeps the feed's folder filled with the last few hours."""

    feed: ClassVar[RadarFeed]

    data_dir: Path
    http: httpx.AsyncClient
    interval_s: float = 20.0
    retention: timedelta = timedelta(hours=3)
    now: Callable[[], datetime] = _now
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
        """Fetch the newest file we do not have yet. Returns its path, or None."""
        self._prune()
        now, feed = self.now(), self.feed
        newest = now - (now - datetime.min.replace(tzinfo=UTC)) % feed.cadence
        for steps in range(_LOOK_BACK):
            moment = newest - steps * feed.cadence
            target = self.folder / feed.filename(moment)
            if target.exists():
                return None
            if await fetch_file(self.http, feed.url(moment), target, largest=feed.largest_file):
                log.info(f"{feed.name}.done", filename=target.name, bytes=target.stat().st_size)
                return target
        return None

    def _prune(self) -> None:
        oldest = self.now() - self.retention
        for moment, path in self.feed.files(self.folder):
            if moment < oldest:
                path.unlink(missing_ok=True)
        # A killed process leaves its download behind.
        for partial in self.folder.glob("*.part"):
            if time.time() - partial.stat().st_mtime > 2 * DOWNLOAD_LIMIT_S:
                partial.unlink(missing_ok=True)


__all__ = ["RadarFeed", "RadarLoop"]
