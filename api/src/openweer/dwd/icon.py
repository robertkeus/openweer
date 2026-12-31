"""ICON-D2, DWD's forecast model: which runs exist and where they are kept.

A run starts every three hours and is out about an hour later. It is kept as one
folder with the position of every grid cell and the rain since the start, per hour.
"""

from __future__ import annotations

import re
from datetime import UTC, datetime, timedelta
from pathlib import Path

ICON_BASE_URL = "https://opendata.dwd.de/weather/nwp/v1/m/icon-d2/p"
RUN_EVERY = timedelta(hours=3)
# The hourly map starts after the two hours of radar and looks a day ahead. The
# hours beyond that are for when a newer run is late.
ICON_HOURS: tuple[int, ...] = tuple(range(1, 31))
LATITUDES = "clat.grib2"
LONGITUDES = "clon.grib2"

_RUN_RE = re.compile(r"\d{10}")


def icon_folder(data_dir: Path) -> Path:
    return data_dir / "raw" / "dwd_icon_d2"


def run_name(started_at: datetime) -> str:
    return f"{started_at.astimezone(UTC):%Y%m%d%H}"


def rain_filename(hour: int) -> str:
    return f"tot_prec_{hour:03d}.grib2"


def run_urls(started_at: datetime) -> dict[str, str]:
    """Our file name and DWD's address for everything we keep of a run."""
    run = f"r/{started_at.astimezone(UTC):%Y-%m-%dT%H}%3A00/s"
    first = f"{run}/PT000H00M.grib2"
    return {
        LATITUDES: f"{ICON_BASE_URL}/CLAT/{first}",
        LONGITUDES: f"{ICON_BASE_URL}/CLON/{first}",
    } | {
        rain_filename(hour): f"{ICON_BASE_URL}/TOT_PREC/{run}/PT{hour:03d}H00M.grib2"
        for hour in ICON_HOURS
    }


def icon_runs(folder: Path) -> list[Path]:
    """Every complete run, oldest first."""
    if not folder.is_dir():
        return []
    return sorted(p for p in folder.iterdir() if p.is_dir() and _RUN_RE.fullmatch(p.name))


def latest_icon_run(folder: Path) -> Path | None:
    runs = icon_runs(folder)
    return runs[-1] if runs else None


__all__ = [
    "ICON_HOURS",
    "LATITUDES",
    "LONGITUDES",
    "RUN_EVERY",
    "icon_folder",
    "icon_runs",
    "latest_icon_run",
    "rain_filename",
    "run_name",
    "run_urls",
]
