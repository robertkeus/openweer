"""Forecast models at a point: the hours after the radar nowcast ends.

HARMONIE in KNMI's area, DWD's ICON-D2 beyond it and the Met Office's UKV in the UK,
as on the map. All have rain
per hour, so there is one sample per forecast hour; nothing in between is made up.
"""

from __future__ import annotations

from datetime import datetime
from pathlib import Path

from openweer.forecast.rain_2h import RainSample, sample_grid
from openweer.grids.store import HARMONIE, ICON, UKV, Kind, grid_for
from openweer.tiler.radar_choice import is_knmi_area, is_uk_area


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

    def from_model(kind: Kind, run: Path | None) -> list[RainSample]:
        return sample_grid(grid_for(kind, run), lat, lon, analysis_at) if run is not None else []

    if is_uk_area(lat, lon):
        return from_model(UKV, ukv_run)
    german = [] if is_knmi_area(lat, lon) else from_model(ICON, icon_run)
    return german or from_model(HARMONIE, tar_path)
