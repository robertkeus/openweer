"""A small DWD radar tar with the real layout, projection and corners."""

from __future__ import annotations

import io
import tarfile
from datetime import datetime
from pathlib import Path

import h5py
import numpy as np
from rasterio.warp import transform

from openweer.dwd.radar import rv_filename

PROJ = (
    "+proj=stere +lat_ts=60 +lat_0=90 +lon_0=10 +x_0=543196.83521776402 "
    "+y_0=3622588.8619310022 +units=m +a=6378137 +b=6356752.3142451802 +no_defs"
)
NODATA = 4294967295


def cell(lat: float, lon: float) -> tuple[int, int]:
    """Row and column of a place in the grid."""
    x, y = transform("EPSG:4326", PROJ, [lon], [lat])
    return round((500 - y[0]) / 1000), round((x[0] + 500) / 1000)


def write_rv(
    folder: Path,
    at: datetime,
    *,
    raw: int = 0,
    steps: tuple[int, ...] = (0, 5, 10),
    nodata_at: tuple[float, float] | None = None,
) -> Path:
    """`raw` everywhere: 0 is dry, and n stands for (n - 1) / 1000 mm per five minutes."""
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / rv_filename(at)
    grid = np.full((1200, 1100), raw, dtype=np.uint32)
    if nodata_at is not None:
        grid[cell(*nodata_at)] = NODATA
    with tarfile.open(path, "w") as tar:
        for step in steps:
            content = _odim(grid)
            info = tarfile.TarInfo(f"composite_rv_{at:%Y%m%d_%H%M}_{step:03d}-hd5")
            info.size = len(content)
            tar.addfile(info, io.BytesIO(content))
    return path


def _odim(grid: np.ndarray) -> bytes:
    buffer = io.BytesIO()
    with h5py.File(buffer, "w") as f:
        f.create_dataset("dataset1/data1/data", data=grid, compression="gzip")
        what = f.create_group("dataset1/data1/what").attrs
        what["gain"], what["offset"] = 0.001, -0.001
        what["nodata"], what["undetect"] = float(NODATA), 0.0
        where = f.create_group("where").attrs
        where["projdef"] = np.bytes_(PROJ)
        where["xscale"], where["yscale"] = 1000.0, 1000.0
        where["UL_lon"], where["UL_lat"] = 1.463301510256666, 55.862087108249824
    return buffer.getvalue()
