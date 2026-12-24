"""Observed rain at a point over the past two hours.

Every radar file starts with the observation of its own moment. The slider's
bars to the left of "Nu" are those observations, one per file.
"""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from pathlib import Path

from openweer.forecast.file_cache import once_per_file
from openweer.forecast.rain_2h import RainSample, sample_grid
from openweer.tiler.radar_hdf5 import read_radar_hdf5

HISTORY = timedelta(hours=2)

# One file per five minutes, and room for a new one before the oldest goes.
_read_observation = once_per_file(
    lambda path: read_radar_hdf5(path, first_only=True), keep=HISTORY // timedelta(minutes=5) + 1
)


def sample_rain_history(
    radar_dir: Path, *, lat: float, lon: float, analysis_at: datetime
) -> list[RainSample]:
    """One sample per radar file in the two hours before `analysis_at`, oldest first."""
    samples: list[RainSample] = []
    for path in sorted(radar_dir.glob("*.h5")):
        moment = _moment_in_name(path)
        if moment is None or not analysis_at - HISTORY <= moment < analysis_at:
            continue
        samples.extend(sample_grid(grid, lat, lon, analysis_at) for grid in _read_observation(path))
    return samples


def _moment_in_name(path: Path) -> datetime | None:
    """KNMI ends the name with the analysis time: `RAD_NL25_RAC_FM_202612241720.h5`."""
    try:
        return datetime.strptime(path.stem[-12:], "%Y%m%d%H%M").replace(tzinfo=UTC)
    except ValueError:
        return None
