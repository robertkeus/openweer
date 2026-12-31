"""Read a UKV run into mm/h images, one per forecast hour.

Each file holds the rain and melted snow of one hour in metres, on a grid of 2 km
in the projection it describes itself. The first row is the southernmost.
"""

from __future__ import annotations

from datetime import timedelta
from pathlib import Path

import h5py
import numpy as np
from affine import Affine
from rasterio.crs import CRS

from openweer._logging import get_logger
from openweer.metoffice.ukv import UKV_HOURS, ukv_filename, ukv_started_at
from openweer.tiler.radar_hdf5 import RadarSubImage

log = get_logger(__name__)

_RAIN = "lwe_thickness_of_precipitation_amount"
_METRES_TO_MM = 1000.0
_WETTEST = 1000.0  # mm in an hour; the files mark missing values with a huge number


def read_ukv_run(folder: Path) -> list[RadarSubImage]:
    """Rain per hour in the run, oldest first. An hour that cannot be read is left out."""
    images = (read_ukv_hour(folder, hour) for hour in UKV_HOURS)
    return [image for image in images if image is not None]


def read_ukv_hour(folder: Path, hour: int) -> RadarSubImage | None:
    """The hour that ends `hour` hours after the start of the run."""
    path = folder / ukv_filename(hour)
    try:
        with h5py.File(path, "r") as f:
            values = f[_RAIN][...][::-1].astype(np.float32) * np.float32(_METRES_TO_MM)
            grid = f[str(f[_RAIN].attrs["grid_mapping"].decode("ascii"))].attrs
            xs, ys = f["projection_x_coordinate"][...], f["projection_y_coordinate"][...]
            crs = CRS.from_proj4(
                f"+proj=laea +lat_0={float(grid['latitude_of_projection_origin'][0])} "
                f"+lon_0={float(grid['longitude_of_projection_origin'][0])} "
                f"+a={float(grid['semi_major_axis'][0])} "
                f"+b={float(grid['semi_minor_axis'][0])} +units=m +no_defs"
            )
    except (OSError, KeyError, ValueError):
        log.exception("ukv.read_failed", run=folder.name, file=path.name)
        return None
    values[~(values < _WETTEST)] = np.nan
    step_x = float(xs[-1] - xs[0]) / (len(xs) - 1)
    step_y = float(ys[-1] - ys[0]) / (len(ys) - 1)
    return RadarSubImage(
        name=f"ukv_h{hour:02d}",
        valid_at=ukv_started_at(folder) + timedelta(hours=hour),
        mm_per_h=values.astype(np.float16),
        # The coordinates are those of the middle of each cell.
        transform=Affine(
            step_x, 0, float(xs[0]) - step_x / 2, 0, -step_y, float(ys[-1]) + step_y / 2
        ),
        crs=crs,
    )


__all__ = ["read_ukv_hour", "read_ukv_run"]
