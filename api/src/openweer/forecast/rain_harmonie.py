"""HARMONIE rain at a point: the hours after the radar nowcast ends.

KNMI Open Data resolves HARMONIE precipitation per hour, so there is one sample
per forecast hour; nothing in between is made up.
"""

from __future__ import annotations

from datetime import datetime
from pathlib import Path

from openweer.forecast.file_cache import once_per_file
from openweer.forecast.rain_2h import RainSample, sample_grid
from openweer.tiler.harmonie_grib import read_harmonie_tar
from openweer.tiler.pipeline import HARMONIE_FORECAST_HOURS

_read_run = once_per_file(
    lambda path: read_harmonie_tar(path, forecast_hours=HARMONIE_FORECAST_HOURS), keep=1
)


def sample_harmonie_at_point(
    tar_path: Path, *, lat: float, lon: float, analysis_at: datetime
) -> list[RainSample]:
    """mm/h for every forecast hour in the tar.

    `analysis_at` is the slider's t=0, the radar analysis time, so the samples
    line up with those of the nowcast.
    """
    return [sample_grid(grid, lat, lon, analysis_at) for grid in _read_run(tar_path)]
