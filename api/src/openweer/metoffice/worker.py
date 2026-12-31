"""Fetches the Met Office's radar images, forecast runs and station reports."""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from dataclasses import dataclass
from datetime import UTC, datetime
from pathlib import Path

import httpx

from openweer._logging import get_logger
from openweer.forecast.station_file import write_stations
from openweer.ingest.download import fetch_bytes
from openweer.ingest.radar_loop import RadarFeed, RadarLoop
from openweer.ingest.run_loop import ModelFeed, ModelRunLoop
from openweer.metoffice.radar import (
    CADENCE,
    radar_filename,
    radar_files,
    radar_folder,
    radar_url,
)
from openweer.metoffice.stations import (
    LARGEST_ANSWER,
    read_stations,
    stations_url,
    uk_stations_file,
)
from openweer.metoffice.ukv import (
    RUN_EVERY,
    UKV_HOURS,
    ukv_filename,
    ukv_folder,
    ukv_run_name,
    ukv_runs,
    ukv_urls,
)

log = get_logger(__name__)


class UkRadarLoop(RadarLoop):
    """Keeps `raw/metoffice_radar/` filled with the last few hours."""

    feed = RadarFeed(
        name="metoffice.radar",
        cadence=CADENCE,
        largest_file=16 * 1024 * 1024,  # a normal one is about 0.9 MB
        folder=radar_folder,
        filename=radar_filename,
        url=radar_url,
        files=radar_files,
    )


class UkvLoop(ModelRunLoop):
    """Keeps the last runs in `raw/metoffice_ukv/<run>/`."""

    feed = ModelFeed(
        name="metoffice.ukv",
        every=RUN_EVERY,
        look_back=4,
        folder=ukv_folder,
        run_name=ukv_run_name,
        urls=ukv_urls,
        last_file=ukv_filename(UKV_HOURS[-1]),
        runs=ukv_runs,
    )


@dataclass(slots=True)
class UkStationLoop:
    """Keeps `raw/metoffice_stations/latest.json` up to date."""

    data_dir: Path
    http: httpx.AsyncClient
    interval_s: float = 300.0
    now: Callable[[], datetime] = lambda: datetime.now(UTC)

    async def run(self) -> None:
        """Forever. A failure costs one round, never the ingest worker."""
        while True:
            try:
                await self.tick()
            except Exception:
                log.exception("metoffice.stations.tick_failed")
            await asyncio.sleep(self.interval_s)

    async def tick(self) -> int:
        """Ask for the last two hours. Returns how many stations have a report."""
        content = await fetch_bytes(self.http, stations_url(self.now()), largest=LARGEST_ANSWER)
        observations = await asyncio.to_thread(read_stations, content)
        # An empty answer is a fault over there; the reports we have are better.
        if observations:
            write_stations(uk_stations_file(self.data_dir), observations)
        return len(observations)


__all__ = ["UkRadarLoop", "UkStationLoop", "UkvLoop"]
