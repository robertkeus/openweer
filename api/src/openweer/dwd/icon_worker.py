"""Fetches each new ICON-D2 run once all of it is out, and clears old runs."""

from __future__ import annotations

import asyncio
import shutil
from collections.abc import Callable
from dataclasses import dataclass, field
from datetime import UTC, datetime
from pathlib import Path

import httpx

from openweer._logging import get_logger
from openweer.dwd.download import fetch_file
from openweer.dwd.icon import (
    ICON_HOURS,
    RUN_EVERY,
    icon_folder,
    icon_runs,
    rain_filename,
    run_name,
    run_urls,
)

log = get_logger(__name__)

_LOOK_BACK = 3  # runs
_KEEP = 2
_FILES_AT_ONCE = 4
_LARGEST_FILE = 16 * 1024 * 1024  # a normal one is about 0.6 MB
_UNFINISHED = ".part"


@dataclass(slots=True)
class DwdIconLoop:
    """Keeps the last runs in `raw/dwd_icon_d2/<run>/`, each of them complete."""

    data_dir: Path
    http: httpx.AsyncClient
    interval_s: float = 120.0
    now: Callable[[], datetime] = lambda: datetime.now(UTC)
    folder: Path = field(init=False)

    def __post_init__(self) -> None:
        self.folder = icon_folder(self.data_dir)

    async def run(self) -> None:
        """Forever. A failure costs one round, never the ingest worker."""
        while True:
            try:
                await self.tick()
            except Exception:
                log.exception("dwd.icon.tick_failed")
            await asyncio.sleep(self.interval_s)

    async def tick(self) -> Path | None:
        """Fetch the newest run we do not have yet. Returns its folder, or None."""
        now = self.now()
        newest = now - (now - datetime.min.replace(tzinfo=UTC)) % RUN_EVERY
        for steps in range(_LOOK_BACK):
            started_at = newest - steps * RUN_EVERY
            target = self.folder / run_name(started_at)
            if target.is_dir():
                return None
            if await self._fetch(started_at, target):
                self._prune()
                return target
        return None

    async def _fetch(self, started_at: datetime, target: Path) -> bool:
        """False while DWD has not published the whole run."""
        work = target.with_name(target.name + _UNFINISHED)
        shutil.rmtree(work, ignore_errors=True)
        urls = run_urls(started_at)
        # The last hour comes out last, so without it there is no need to ask further.
        last = rain_filename(ICON_HOURS[-1])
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
        log.info("dwd.icon.done", run=target.name, files=len(urls) + 1)
        return True

    async def _fetch_file(self, url: str, target: Path) -> bool:
        return await fetch_file(self.http, url, target, largest=_LARGEST_FILE)

    def _prune(self) -> None:
        for old in icon_runs(self.folder)[:-_KEEP]:
            shutil.rmtree(old, ignore_errors=True)


__all__ = ["DwdIconLoop"]
