"""The RV composite: which files exist, where they are kept, and which one to use."""

from __future__ import annotations

import re
from collections.abc import Iterable
from datetime import UTC, datetime, timedelta
from pathlib import Path

RV_BASE_URL = "https://opendata.dwd.de/weather/radar/composite/rv"
RV_FOLDER = "dwd_radar_rv"
CADENCE = timedelta(minutes=5)

# Older than this, the forecast has moved too far from what is falling now.
_LARGEST_LAG = timedelta(minutes=15)
_NAME_RE = re.compile(r"composite_rv_(\d{8}_\d{4})\.tar")


def rv_filename(analysis_at: datetime) -> str:
    return f"composite_rv_{analysis_at.astimezone(UTC):%Y%m%d_%H%M}.tar"


def rv_moment(filename: str) -> datetime | None:
    """The analysis time in a file name; None for any other file."""
    match = _NAME_RE.fullmatch(filename)
    if match is None:
        return None
    try:
        return datetime.strptime(match.group(1), "%Y%m%d_%H%M").replace(tzinfo=UTC)
    except ValueError:
        return None


def rv_folder(data_dir: Path) -> Path:
    return data_dir / "raw" / RV_FOLDER


def rv_files(folder: Path) -> list[tuple[datetime, Path]]:
    """Every file in `folder` with its analysis time, oldest first."""
    found = ((rv_moment(path.name), path) for path in folder.glob("composite_rv_*.tar"))
    return sorted((moment, path) for moment, path in found if moment is not None)


def rv_file_for(files: Iterable[tuple[datetime, Path]], analysis_at: datetime) -> Path | None:
    """The newest of `files` up to `analysis_at`. DWD publishes a few minutes after KNMI."""
    recent = [path for at, path in files if analysis_at - _LARGEST_LAG <= at <= analysis_at]
    return recent[-1] if recent else None


__all__ = [
    "CADENCE",
    "RV_BASE_URL",
    "RV_FOLDER",
    "rv_file_for",
    "rv_filename",
    "rv_files",
    "rv_folder",
    "rv_moment",
]
