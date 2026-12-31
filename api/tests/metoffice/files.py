"""Small Met Office files with the real layout and projections."""

from __future__ import annotations

from collections.abc import Mapping
from datetime import datetime, timedelta
from pathlib import Path

import h5py
import numpy as np
from rasterio.warp import transform

from openweer.metoffice.radar import radar_filename, radar_folder
from openweer.metoffice.ukv import ukv_filename, ukv_folder, ukv_run_name

RADAR_PROJ = (
    "+proj=tmerc +lat_0=49 +lon_0=-2 +k=0.999601 +x_0=400000 +y_0=-100000 +ellps=airy +units=m"
)
LONDON = (51.51, -0.13)
EDINBURGH = (55.95, -3.19)
_TOP, _LEFT = 1_300_000, -100_000
SHAPE = (1400, 850)  # km


def cell(lat: float, lon: float) -> tuple[int, int]:
    """Row and column of a place in the radar image."""
    x, y = transform("EPSG:4326", RADAR_PROJ, [lon], [lat])
    return round((_TOP - y[0]) / 1000), round((x[0] - _LEFT) / 1000)


def write_radar(
    data_dir: Path, at: datetime, mm_per_h: np.ndarray | float, *, missing_from_row: int = 9999
) -> Path:
    path = radar_folder(data_dir) / radar_filename(at)
    path.parent.mkdir(parents=True, exist_ok=True)
    grid = np.array(np.broadcast_to(np.asarray(mm_per_h, dtype=np.float32), SHAPE))
    grid[missing_from_row:] = -1.0
    lon, lat = transform(RADAR_PROJ, "EPSG:4326", [_LEFT], [_TOP])
    with h5py.File(path, "w") as f:
        f.create_dataset("dataset1/data1/data", data=grid, compression="gzip")
        what = f.create_group("dataset1/data1/what").attrs
        what["gain"], what["offset"], what["nodata"], what["undetect"] = 1.0, 0.0, -1.0, 0.0
        where = f.create_group("where").attrs
        where["projdef"] = np.bytes_(RADAR_PROJ)
        where["xscale"], where["yscale"] = 1000.0, 1000.0
        where["UL_lon"], where["UL_lat"] = lon[0], lat[0]
        moment = f.create_group("what").attrs
        moment["date"], moment["time"] = np.bytes_(f"{at:%Y%m%d}"), np.bytes_(f"{at:%H%M%S}")
    return path


def write_run(
    data_dir: Path, started_at: datetime, mm: Mapping[int, float], *, dry_north: bool = False
) -> Path:
    """`mm` of rain in each of these hours, everywhere or only in the southern half."""
    run = ukv_folder(data_dir) / ukv_run_name(started_at)
    run.mkdir(parents=True)
    for hour, amount in mm.items():
        rows, cols = 97, 105
        metres = np.full((rows, cols), amount / 1000, dtype=np.float32)
        if dry_north:
            metres[rows // 2 :] = 0.0  # the first row is the southernmost
        with h5py.File(run / ukv_filename(hour), "w") as f:
            rain = f.create_dataset("lwe_thickness_of_precipitation_amount", data=metres)
            rain.attrs["grid_mapping"] = np.bytes_(b"lambert_azimuthal_equal_area")
            grid = f.create_dataset("lambert_azimuthal_equal_area", data=0).attrs
            for name, value in (
                ("latitude_of_projection_origin", 54.9),
                ("longitude_of_projection_origin", -2.5),
                ("semi_major_axis", 6378137.0),
                ("semi_minor_axis", 6356752.31414036),
            ):
                grid[name] = np.array([value])
            f["projection_y_coordinate"] = np.float32(-1_036_000 + 20_000 * np.arange(rows))
            f["projection_x_coordinate"] = np.float32(-1_158_000 + 20_000 * np.arange(cols))
    return run


def showers(*, moved: tuple[int, int] = (0, 0)) -> np.ndarray:
    """The same showers all over the country, moved this many km down and right."""
    grid = np.zeros(SHAPE, dtype=np.float32)
    places = np.random.default_rng(1)
    for _ in range(600):
        row, col = places.integers(40, SHAPE[0] - 40), places.integers(40, SHAPE[1] - 40)
        size, amount = places.integers(4, 12), places.uniform(0.5, 6)
        grid[row : row + size, col : col + size] = amount
    return np.roll(grid, moved, axis=(0, 1))


def quarter(at: datetime, steps: int) -> datetime:
    return at + steps * timedelta(minutes=15)
