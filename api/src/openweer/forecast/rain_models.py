"""Forecast models at a point: the hours after the radar nowcast ends.

HARMONIE in KNMI's area, DWD's ICON-D2 beyond it and the Met Office's UKV in the UK,
as on the map. All have rain
per hour, so there is one sample per forecast hour; nothing in between is made up.
"""

from __future__ import annotations

from datetime import datetime
from pathlib import Path

from openweer.forecast.file_cache import once_per_file
from openweer.forecast.rain_2h import RainSample, sample_grids
from openweer.tiler.harmonie_grib import read_harmonie_tar
from openweer.tiler.icon_grib import read_icon_run
from openweer.tiler.pipeline import HARMONIE_FORECAST_HOURS
from openweer.tiler.radar_choice import is_knmi_area, is_uk_area
from openweer.tiler.ukv_netcdf import read_ukv_run

_read_run = once_per_file(
    lambda path: read_harmonie_tar(path, forecast_hours=HARMONIE_FORECAST_HOURS), keep=1
)
_read_icon = once_per_file(read_icon_run, keep=1)
_read_ukv = once_per_file(read_ukv_run, keep=1)


def sample_models_at_point(
    tar_path: Path | None,
    icon_run: Path | None,
    ukv_run: Path | None = None,
    *,
    lat: float,
    lon: float,
    analysis_at: datetime,
) -> list[RainSample]:
    """mm/h for every forecast hour of the model that counts here.

    `analysis_at` is the slider's t=0, the radar analysis time, so the samples
    line up with those of the nowcast.
    """
    if is_uk_area(lat, lon):
        return sample_grids(_read_ukv(ukv_run), lat, lon, analysis_at) if ukv_run else []
    if icon_run is not None and not is_knmi_area(lat, lon):
        samples = sample_grids(_read_icon(icon_run), lat, lon, analysis_at)
        if samples:
            return samples
    if tar_path is None:
        return []
    return sample_grids(_read_run(tar_path), lat, lon, analysis_at)
