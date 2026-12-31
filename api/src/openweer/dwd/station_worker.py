"""Reads DWD's station reports as they come out.

A new file appears every few minutes, under a name that cannot be worked out, so
this looks at the list. The first round goes back a day for the rain total.
"""

from __future__ import annotations

import asyncio
import re
from collections.abc import Callable
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta
from pathlib import Path

import httpx

from openweer._logging import get_logger
from openweer.dwd.stations import (
    LARGEST_REPORT_FILE,
    STATIONS_BASE_URL,
    StationLog,
    read_reports,
    stations_file,
)
from openweer.forecast.station_file import write_stations
from openweer.ingest.download import fetch_bytes

log = get_logger(__name__)

_LOOK_BACK = timedelta(hours=25)
_FILES_AT_ONCE = 4
_LARGEST_LIST = 4 * 1024 * 1024
_NAME_RE = re.compile(r'href="(Z__C_EDZW_(\d{14})_bda01[\w%,]{1,80}\.geojson\.gz)"')


def report_files(listing: str) -> list[tuple[datetime, str]]:
    """Every report file DWD lists, newest first."""
    found = [
        (datetime.strptime(moment, "%Y%m%d%H%M%S").replace(tzinfo=UTC), name)
        for name, moment in _NAME_RE.findall(listing)
    ]
    return sorted(set(found), reverse=True)


@dataclass(slots=True)
class DwdStationLoop:
    """Keeps `raw/dwd_stations/latest.json` up to date."""

    data_dir: Path
    http: httpx.AsyncClient
    interval_s: float = 120.0
    now: Callable[[], datetime] = lambda: datetime.now(UTC)
    _log: StationLog = field(default_factory=StationLog)
    _seen: dict[str, datetime] = field(default_factory=dict)

    async def run(self) -> None:
        """Forever. A failure costs one round, never the ingest worker."""
        while True:
            try:
                await self.tick()
            except Exception:
                log.exception("dwd.stations.tick_failed")
            await asyncio.sleep(self.interval_s)

    async def tick(self) -> int:
        """Read every file we have not seen. Returns how many that were."""
        oldest = self.now() - _LOOK_BACK
        listing = await fetch_bytes(self.http, f"{STATIONS_BASE_URL}/", largest=_LARGEST_LIST)
        files = [
            (moment, name)
            for moment, name in report_files(listing.decode("utf-8", errors="replace"))
            if moment >= oldest and name not in self._seen
        ]
        for start in range(0, len(files), _FILES_AT_ONCE):
            batch = files[start : start + _FILES_AT_ONCE]
            await asyncio.gather(*(self._read(moment, name) for moment, name in batch))
            # Newest first, so the first few files already hold the current weather.
            await asyncio.to_thread(self._write, oldest)
        self._seen = {name: moment for name, moment in self._seen.items() if moment >= oldest}
        return len(files)

    async def _read(self, moment: datetime, name: str) -> None:
        """One file. A broken one is skipped for good; a failed download is tried again."""
        try:
            content = await fetch_bytes(
                self.http, f"{STATIONS_BASE_URL}/{name}", largest=LARGEST_REPORT_FILE
            )
        except (httpx.HTTPError, TimeoutError) as exc:
            log.warning("dwd.stations.download_failed", filename=name, error=type(exc).__name__)
            return
        self._seen[name] = moment
        try:
            self._log.add(await asyncio.to_thread(read_reports, content))
        except (ValueError, KeyError, TypeError, OSError, EOFError):
            log.exception("dwd.stations.unreadable", filename=name)

    def _write(self, oldest: datetime) -> None:
        self._log.forget_before(oldest)
        write_stations(stations_file(self.data_dir), self._log.observations())


__all__ = ["DwdStationLoop", "report_files"]
