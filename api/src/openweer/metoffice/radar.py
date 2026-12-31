"""The UK radar composite: which files exist, where they are kept, and which one to use.

One image of 1 km per quarter of an hour, out about six minutes later. The Met
Office publishes no forecast with it, so `tiler/radar_motion.py` makes one.
"""

from __future__ import annotations

import re
from datetime import UTC, datetime, timedelta
from pathlib import Path

RADAR_BASE_URL = "https://met-office-radar-obs-data.s3.eu-west-2.amazonaws.com/radar"
CADENCE = timedelta(minutes=15)
# Two hours ahead, and the delay of the newest image compared to KNMI's.
FURTHEST = timedelta(minutes=150)

_NAME_RE = re.compile(r"(\d{12})_uk_radar\.h5")


def radar_filename(measured_at: datetime) -> str:
    return f"{measured_at.astimezone(UTC):%Y%m%d%H%M}_uk_radar.h5"


def radar_url(measured_at: datetime) -> str:
    return (
        f"{RADAR_BASE_URL}/{measured_at.astimezone(UTC):%Y/%m/%d/%Y%m%d%H%M}"
        "_ODIM_ng_radar_rainrate_composite_1km_UK.h5"
    )


def radar_folder(data_dir: Path) -> Path:
    return data_dir / "raw" / "metoffice_radar"


def radar_files(folder: Path) -> list[tuple[datetime, Path]]:
    """Every file in `folder` with the time it was measured, oldest first."""
    found: list[tuple[datetime, Path]] = []
    for path in folder.glob("*_uk_radar.h5"):
        name = _NAME_RE.fullmatch(path.name)
        if name is not None:
            moment = datetime.strptime(name.group(1), "%Y%m%d%H%M").replace(tzinfo=UTC)
            found.append((moment, path))
    return sorted(found)


__all__ = [
    "CADENCE",
    "FURTHEST",
    "RADAR_BASE_URL",
    "radar_filename",
    "radar_files",
    "radar_folder",
    "radar_url",
]
