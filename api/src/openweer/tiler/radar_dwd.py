"""Read DWD's RV radar composite: one tar with an ODIM HDF5 file per five minutes.

Layout (verified against `composite_rv_20261231_1045.tar`):
- `composite_rv_<date>_<time>_<minutes ahead>-hd5`, from 000 to 120.
- Each holds mm per five minutes on a grid of 1 km (see `tiler/odim.py`).
"""

from __future__ import annotations

import io
import re
import tarfile
from datetime import UTC, datetime, timedelta
from pathlib import Path

from openweer.tiler.odim import read_odim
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
            sub_images.append(
                read_odim(
                    io.BytesIO(data.read()),
                    name=member.name,
                    to_mm_per_h=_ACCUMULATION_TO_MM_PER_H,
                    valid_at=valid_at,
                )
            )
            if first_only:
                break
    return sorted(sub_images, key=lambda s: s.valid_at)


__all__ = ["read_radar_dwd"]
