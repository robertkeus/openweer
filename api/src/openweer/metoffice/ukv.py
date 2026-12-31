"""UKV, the Met Office's forecast model of 2 km: which runs exist and where they are kept.

A run starts every hour, but only every third one looks further than twelve hours.
Those are out almost four hours after they start.
"""

from __future__ import annotations

import re
from datetime import UTC, datetime, timedelta
from pathlib import Path

UKV_BASE_URL = (
    "https://met-office-atmospheric-model-data.s3.eu-west-2.amazonaws.com/uk-deterministic-2km"
)
RUN_EVERY = timedelta(hours=3)
# By the time a run is out, its first hours are radar. It has to last until a day ahead.
UKV_HOURS: tuple[int, ...] = tuple(range(4, 32))

_RUN_RE = re.compile(r"\d{10}")


def ukv_folder(data_dir: Path) -> Path:
    return data_dir / "raw" / "metoffice_ukv"


def ukv_run_name(started_at: datetime) -> str:
    return f"{started_at.astimezone(UTC):%Y%m%d%H}"


def ukv_started_at(run: Path) -> datetime:
    return datetime.strptime(run.name, "%Y%m%d%H").replace(tzinfo=UTC)


def ukv_filename(hour: int) -> str:
    return f"rain_{hour:03d}.nc"


def ukv_urls(started_at: datetime) -> dict[str, str]:
    """Our file name and the address of the rain and snow in each hour of a run."""
    run = f"{UKV_BASE_URL}/{started_at.astimezone(UTC):%Y%m%dT%H00Z}"
    return {
        ukv_filename(hour): (
            f"{run}/{(started_at + timedelta(hours=hour)).astimezone(UTC):%Y%m%dT%H00Z}"
            f"-PT{hour:04d}H00M-precipitation_accumulation-PT01H.nc"
        )
        for hour in UKV_HOURS
    }


def ukv_runs(folder: Path) -> list[Path]:
    """Every complete run, oldest first."""
    if not folder.is_dir():
        return []
    return sorted(p for p in folder.iterdir() if p.is_dir() and _RUN_RE.fullmatch(p.name))


def latest_ukv_run(folder: Path) -> Path | None:
    runs = ukv_runs(folder)
    return runs[-1] if runs else None


__all__ = [
    "RUN_EVERY",
    "UKV_HOURS",
    "latest_ukv_run",
    "ukv_filename",
    "ukv_folder",
    "ukv_run_name",
    "ukv_runs",
    "ukv_started_at",
    "ukv_urls",
]
