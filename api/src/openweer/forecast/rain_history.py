"""Observed rain at a point over the past two hours.

Every radar file starts with the observation of its own moment. The slider's
bars to the left of "Nu" are those observations, one per file.
"""

from __future__ import annotations

from collections.abc import Callable, Iterable
from datetime import UTC, datetime, timedelta
from pathlib import Path

from openweer.dwd.radar import rv_files, rv_folder
from openweer.forecast.file_cache import Grids, once_per_file
from openweer.forecast.rain_2h import RainSample, sample_grids
from openweer.metoffice.radar import radar_files, radar_folder
from openweer.tiler.radar_choice import is_knmi_area, is_uk_area
from openweer.tiler.radar_dwd import read_radar_dwd
from openweer.tiler.radar_hdf5 import read_radar_hdf5
from openweer.tiler.radar_uk import read_radar_uk

HISTORY = timedelta(hours=2)

# One file per five minutes, and room for a new one before the oldest goes.
_read_observation = once_per_file(
    lambda path: read_radar_hdf5(path, first_only=True), keep=HISTORY // timedelta(minutes=5) + 1
)

_read_dwd_observation = once_per_file(
    lambda path: read_radar_dwd(path, first_only=True), keep=HISTORY // timedelta(minutes=5) + 1
)

# The Met Office measures once per quarter of an hour.
_read_uk_observation = once_per_file(read_radar_uk, keep=HISTORY // timedelta(minutes=15) + 1)


def sample_rain_history(
    radar_dir: Path,
    *,
    lat: float,
    lon: float,
    analysis_at: datetime,
    data_dir: Path | None = None,
) -> list[RainSample]:
    """One sample per radar file in the two hours before `analysis_at`, oldest first."""
    if data_dir is not None and is_uk_area(lat, lon):
        return _from_files(
            radar_files(radar_folder(data_dir)), _read_uk_observation, lat, lon, analysis_at
        )
    if data_dir is not None and not is_knmi_area(lat, lon):
        german = _from_files(
            rv_files(rv_folder(data_dir)), _read_dwd_observation, lat, lon, analysis_at
        )
        if german:
            return german
    found = ((_moment_in_name(path), path) for path in sorted(radar_dir.glob("*.h5")))
    files = [(moment, path) for moment, path in found if moment is not None]
    return _from_files(files, _read_observation, lat, lon, analysis_at)


def _from_files(
    files: Iterable[tuple[datetime, Path]],
    read: Callable[[Path], Grids],
    lat: float,
    lon: float,
    analysis_at: datetime,
) -> list[RainSample]:
    samples: list[RainSample] = []
    for measured_at, path in files:
        if analysis_at - HISTORY <= measured_at < analysis_at:
            samples.extend(sample_grids(read(path), lat, lon, analysis_at))
    return samples


def _moment_in_name(path: Path) -> datetime | None:
    """KNMI ends the name with the analysis time: `RAD_NL25_RAC_FM_202612241720.h5`."""
    try:
        return datetime.strptime(path.stem[-12:], "%Y%m%d%H%M").replace(tzinfo=UTC)
    except ValueError:
        return None
