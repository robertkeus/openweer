"""Fetches DWD's radar composite as it comes out, and clears old files.

DWD has no push messages. A file appears three to five minutes after its
analysis time under a name we can work out, so we simply ask for it.
"""

from __future__ import annotations

import asyncio
import time
from collections.abc import Callable
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta
from pathlib import Path

import httpx

from openweer._logging import get_logger
from openweer.dwd.download import DOWNLOAD_LIMIT_S, fetch_file
from openweer.dwd.radar import CADENCE, RV_BASE_URL, rv_filename, rv_files, rv_folder

log = get_logger(__name__)

_LOOK_BACK = 4  # files; older ones are of no use to a forecast
_LARGEST_FILE = 64 * 1024 * 1024  # a normal one is about 9 MB


def _now() -> datetime:
    return datetime.now(UTC)


@dataclass(slots=True)
class DwdRadarLoop:
    """Keeps `raw/dwd_radar_rv/` filled with the last few hours."""

    data_dir: Path
    http: httpx.AsyncClient
    interval_s: float = 20.0
    retention: timedelta = timedelta(hours=3)
    now: Callable[[], datetime] = _now
    folder: Path = field(init=False)

    def __post_init__(self) -> None:
        self.folder = rv_folder(self.data_dir)

    async def run(self) -> None:
        """Forever. A failure costs one round, never the ingest worker."""
        while True:
            try:
                await self.tick()
            except Exception:
                log.exception("dwd.radar.tick_failed")
            await asyncio.sleep(self.interval_s)

    async def tick(self) -> Path | None:
        """Fetch the newest file we do not have yet. Returns its path, or None."""
        self._prune()
        now = self.now()
        newest = now - (now - datetime.min.replace(tzinfo=UTC)) % CADENCE
        for steps in range(_LOOK_BACK):
            name = rv_filename(newest - steps * CADENCE)
            target = self.folder / name
            if target.exists():
                return None
            if await fetch_file(self.http, f"{RV_BASE_URL}/{name}", target, largest=_LARGEST_FILE):
                log.info("dwd.radar.done", filename=name, bytes=target.stat().st_size)
                return target
        return None

    def _prune(self) -> None:
        oldest = self.now() - self.retention
        for moment, path in rv_files(self.folder):
            if moment < oldest:
                path.unlink(missing_ok=True)
        # A killed process leaves its download behind.
        for partial in self.folder.glob("*.part"):
            if time.time() - partial.stat().st_mtime > 2 * DOWNLOAD_LIMIT_S:
                partial.unlink(missing_ok=True)


__all__ = ["DwdRadarLoop"]
