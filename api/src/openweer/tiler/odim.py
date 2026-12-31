"""Read one composite in ODIM HDF5, the format European weather services share.

- `/dataset1/data1/data` holds the values as `gain * raw + offset`.
- `undetect` is measured and dry; `nodata` lies outside the radars' reach.
- `/where` has the projection and the corners of the grid.
"""

from __future__ import annotations

import io
from datetime import UTC, datetime
from pathlib import Path

import h5py
import numpy as np
from affine import Affine
from rasterio.crs import CRS
from rasterio.warp import transform as warp_transform

from openweer.tiler.radar_hdf5 import RadarSubImage


def read_odim(
    source: Path | io.BytesIO, *, name: str, to_mm_per_h: float, valid_at: datetime | None = None
) -> RadarSubImage:
    """The image in one file. Without `valid_at` the file's own time counts."""
    with h5py.File(source, "r") as f:
        raw = f["dataset1/data1/data"][...]
        what = f["dataset1/data1/what"].attrs
        where = f["where"].attrs
        crs = CRS.from_proj4(where["projdef"].decode("ascii"))
        left, top = warp_transform("EPSG:4326", crs, [where["UL_lon"]], [where["UL_lat"]])
        transform = Affine(
            float(where["xscale"]), 0.0, left[0], 0.0, -float(where["yscale"]), top[0]
        )
        if valid_at is None:
            moment = (f["what"].attrs["date"] + f["what"].attrs["time"]).decode("ascii")
            valid_at = datetime.strptime(moment, "%Y%m%d%H%M%S").replace(tzinfo=UTC)
        values = raw.astype(np.float32) * np.float32(what["gain"]) + np.float32(what["offset"])
        values[raw == what["undetect"]] = 0.0
        values[raw == what["nodata"]] = np.nan
    return RadarSubImage(
        name=name,
        valid_at=valid_at,
        # Half precision: many images stay in memory, and this halves them.
        mm_per_h=(values * np.float32(to_mm_per_h)).astype(np.float16),
        transform=transform,
        crs=crs,
    )


__all__ = ["read_odim"]
