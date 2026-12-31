"""Read DWD's RV radar composite: one tar with an ODIM HDF5 file per five minutes.

Layout (verified against `composite_rv_20261231_1045.tar`):
- `composite_rv_<date>_<time>_<minutes ahead>-hd5`, from 000 to 120.
- `/dataset1/data1/data` holds mm per five minutes as `gain * raw + offset`.
- `undetect` is measured and dry; `nodata` lies outside the radars' reach.
- `/where` has the projection and the corners of the 1 km grid.
"""

from __future__ import annotations

import io
import re
import tarfile
from datetime import UTC, datetime, timedelta
from pathlib import Path

import h5py
import numpy as np
from affine import Affine
from rasterio.crs import CRS
from rasterio.warp import transform as warp_transform

from openweer.tiler.radar_hdf5 import RadarSubImage

_ACCUMULATION_TO_MM_PER_H = 12.0
_MEMBER_RE = re.compile(r"composite_rv_(\d{8}_\d{4})_(\d{3})-hd5")
# A step is about 0.4 MB. Anything near this is not a radar image.
_LARGEST_MEMBER = 16 * 1024 * 1024


def read_radar_dwd(path: Path, *, first_only: bool = False) -> list[RadarSubImage]:
    """Every step in the tar, oldest first. The first is the observation, the rest forecast.

    Members are read in memory and never unpacked to disk.
    """
    sub_images: list[RadarSubImage] = []
    with tarfile.open(path, "r:") as tar:
        for member in tar:
            name = _MEMBER_RE.fullmatch(member.name)
            if name is None or not member.isfile() or member.size > _LARGEST_MEMBER:
                continue
            if first_only and name.group(2) != "000":
                continue
            data = tar.extractfile(member)
            if data is None:
                continue
            analysis = datetime.strptime(name.group(1), "%Y%m%d_%H%M").replace(tzinfo=UTC)
            valid_at = analysis + timedelta(minutes=int(name.group(2)))
            sub_images.append(_read_step(member.name, data.read(), valid_at))
            if first_only:
                break
    return sorted(sub_images, key=lambda s: s.valid_at)


def _read_step(name: str, content: bytes, valid_at: datetime) -> RadarSubImage:
    with h5py.File(io.BytesIO(content), "r") as f:
        raw = f["dataset1/data1/data"][...]
        what = f["dataset1/data1/what"].attrs
        where = f["where"].attrs
        crs = CRS.from_proj4(where["projdef"].decode("ascii"))
        left, top = warp_transform("EPSG:4326", crs, [where["UL_lon"]], [where["UL_lat"]])
        transform = Affine(
            float(where["xscale"]), 0.0, left[0], 0.0, -float(where["yscale"]), top[0]
        )
        mm = raw.astype(np.float32) * np.float32(what["gain"]) + np.float32(what["offset"])
        mm[raw == what["undetect"]] = 0.0
        mm[raw == what["nodata"]] = np.nan
    return RadarSubImage(
        name=name,
        valid_at=valid_at,
        # Half precision: 25 steps stay in memory, and this halves them to 66 MB.
        mm_per_h=(mm * np.float32(_ACCUMULATION_TO_MM_PER_H)).astype(np.float16),
        transform=transform,
        crs=crs,
    )


__all__ = ["read_radar_dwd"]
