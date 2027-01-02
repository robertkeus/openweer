"""Which radar counts where: KNMI around the Netherlands and Belgium, DWD further east
and south, and the Met Office for the United Kingdom.

Both composites see the border region, each best near its own radars. KNMI's
grid ends in western Germany and measures too little towards that edge, so its
area stops well before it. The map and the answer for one place both choose
here, or they would contradict each other.
"""

from __future__ import annotations

from collections.abc import Callable, Iterable, Sequence
from dataclasses import replace
from datetime import datetime, timedelta
from pathlib import Path

import numpy as np
from affine import Affine
from rasterio.warp import transform_bounds

from openweer.dwd.radar import rv_file_for, rv_files
from openweer.tiler.radar_hdf5 import RadarSubImage

# (lon_min, lat_min, lon_max, lat_max)
KNMI_AREA: tuple[float, float, float, float] = (2.4, 49.4, 7.3, 53.7)

# The two maps: the Netherlands, Belgium and Germany, and the United Kingdom, which ends
# where the other begins. So no place is in both.
CONTINENT_AREA: tuple[float, float, float, float] = (2.4, 47.2, 15.1, 55.1)
UK_AREA: tuple[float, float, float, float] = (-8.7, 49.8, 2.4, 60.9)

# DWD's file is often one round behind KNMI's, so its last step stands in for
# the final minutes. Beyond this it says too little about the moment.
_LARGEST_GAP = timedelta(minutes=15)


def is_knmi_area(lat: float, lon: float) -> bool:
    lon_min, lat_min, lon_max, lat_max = KNMI_AREA
    return lon_min <= lon <= lon_max and lat_min <= lat <= lat_max


def is_uk_area(lat: float, lon: float) -> bool:
    lon_min, lat_min, lon_max, lat_max = UK_AREA
    return lon_min <= lon < lon_max and lat_min <= lat <= lat_max


def dwd_steps(
    dwd_dir: Path | None,
    moments: Sequence[datetime],
    read: Callable[[Path], Iterable[RadarSubImage]],
) -> dict[datetime, RadarSubImage]:
    """The German radar image for each of `moments`, the first being the analysis time.

    A moment without a usable image is left out.
    """
    path = rv_file_for(rv_files(dwd_dir), moments[0]) if dwd_dir is not None and moments else None
    if path is None:
        return {}
    steps = list(read(path))
    chosen = dwd_step_for([step.valid_at for step in steps], moments)
    return {moment: replace(steps[step], valid_at=moment) for moment, step in chosen.items()}


def dwd_step_for(times: Sequence[datetime], moments: Iterable[datetime]) -> dict[datetime, int]:
    """Which of `times`, oldest first, to use for each of `moments`."""
    found: dict[datetime, int] = {}
    for moment in moments:
        recent = [i for i, at in enumerate(times) if moment - _LARGEST_GAP <= at <= moment]
        if recent:
            found[moment] = recent[-1]
    return found


def combine_warped(knmi: np.ndarray, dwd: np.ndarray, transform: Affine) -> np.ndarray:
    """Both radars on one Web Mercator grid; `transform` places that grid.

    KNMI fills its own area and whatever DWD cannot see. Writes into `dwd`: a
    third image of the whole map would cost the server too much memory.
    """
    left, bottom, right, top = transform_bounds("EPSG:4326", "EPSG:3857", *KNMI_AREA)
    height, width = knmi.shape
    xs = transform.c + (np.arange(width) + 0.5) * transform.a
    ys = transform.f + (np.arange(height) + 0.5) * transform.e
    cols = (xs >= left) & (xs <= right)
    rows = (ys >= bottom) & (ys <= top)
    use_knmi = np.isnan(dwd)
    use_knmi[np.ix_(rows, cols)] = True
    np.copyto(dwd, knmi, where=use_knmi)
    return dwd


__all__ = [
    "CONTINENT_AREA",
    "KNMI_AREA",
    "UK_AREA",
    "combine_warped",
    "dwd_step_for",
    "dwd_steps",
    "is_knmi_area",
    "is_uk_area",
]
