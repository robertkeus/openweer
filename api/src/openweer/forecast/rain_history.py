"""Observed rain at a point over the past two hours.

Every radar file starts with the observation of its own moment. The slider's
bars to the left of "Nu" are those observations, one per file. The Met Office measures
once per quarter of an hour; in between, its image moves on as it does on the map.
"""

from __future__ import annotations

from datetime import datetime, timedelta
from pathlib import Path

from openweer.dwd.radar import rv_files, rv_folder
from openweer.forecast.rain_2h import RainSample, sample_grid, uk_samples
from openweer.grids.store import DWD_OBSERVED, KNMI_OBSERVED, Kind, grid_for, usable
from openweer.knmi.radar_files import knmi_radar_files
from openweer.metoffice.radar import radar_folder
from openweer.tiler.radar_choice import is_knmi_area, is_uk_area

HISTORY = timedelta(hours=2)
_STEP = timedelta(minutes=5)


def sample_rain_history(
    radar_dir: Path,
    *,
    lat: float,
    lon: float,
    analysis_at: datetime,
    data_dir: Path | None = None,
) -> list[RainSample]:
    """One sample per five minutes in the two hours before `analysis_at`, oldest first."""
    if data_dir is not None and is_uk_area(lat, lon):
        steps = range(HISTORY // _STEP, 0, -1)
        moments = (analysis_at - step * _STEP for step in steps)
        return uk_samples(radar_folder(data_dir), moments, lat, lon, analysis_at)
    if data_dir is not None and not is_knmi_area(lat, lon):
        german = _from_files(DWD_OBSERVED, rv_files(rv_folder(data_dir)), lat, lon, analysis_at)
        if german:
            return german
    return _from_files(KNMI_OBSERVED, knmi_radar_files(radar_dir), lat, lon, analysis_at)


def _from_files(
    kind: Kind, files: list[tuple[datetime, Path]], lat: float, lon: float, analysis_at: datetime
) -> list[RainSample]:
    past = [(at, path) for at, path in files if analysis_at - HISTORY <= at < analysis_at]
    samples: list[RainSample] = []
    for _, path in usable(kind, past):
        samples += sample_grid(grid_for(kind, path), lat, lon, analysis_at)
    return samples
