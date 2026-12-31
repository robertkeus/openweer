"""Read an ICON-D2 run into mm/h images, one per forecast hour.

ICON has no rows and columns: its cells are triangles in one long list, with their
positions in two separate files. GDAL can unpack the values but gives up on that
kind of grid, so its description (GRIB2 section 3) is swapped for one GDAL knows,
with the same number of cells. The list is then laid on a grid of about 2 km, the
model's own resolution, by taking the nearest cell for every point.
"""

from __future__ import annotations

import math
import struct
from datetime import UTC, datetime, timedelta
from pathlib import Path

import numpy as np
from affine import Affine
from rasterio.crs import CRS
from rasterio.io import MemoryFile

from openweer._logging import get_logger
from openweer.dwd.icon import ICON_HOURS, LATITUDES, LONGITUDES, rain_filename
from openweer.tiler.radar_hdf5 import RadarSubImage

log = get_logger(__name__)

# What we draw, with a margin (lon_min, lat_min, lon_max, lat_max).
_AREA = (2.2, 47.0, 15.3, 55.3)
_STEP_LAT = 0.02
_STEP_LON = 0.03
_INDICATOR = 16  # bytes before the first section
_END = b"7777"
_GRID_SECTION = 3
_UNSTRUCTURED = 101


def read_icon_run(folder: Path) -> list[RadarSubImage]:
    """Rain per hour in the run, oldest first. An hour without its files is left out.

    The files hold the rain since the start, so an hour is the difference of two.
    """
    started_at = datetime.strptime(folder.name, "%Y%m%d%H").replace(tzinfo=UTC)
    nearest, transform = _nearest_cells(
        read_cells(folder / LATITUDES), read_cells(folder / LONGITUDES)
    )
    images: list[RadarSubImage] = []
    before: np.ndarray | None = None
    for hour in ICON_HOURS:
        total = _total(folder / rain_filename(hour), nearest)
        if total is not None and before is not None:
            images.append(
                RadarSubImage(
                    name=f"icon_h{hour:02d}",
                    valid_at=started_at + timedelta(hours=hour),
                    # Rounding in the files can make a total shrink a little.
                    mm_per_h=np.maximum(total - before, 0.0).astype(np.float32),
                    transform=transform,
                    crs=CRS.from_epsg(4326),
                )
            )
        before = total
    return images


def _total(path: Path, nearest: np.ndarray) -> np.ndarray | None:
    try:
        cells = read_cells(path)
        gridded: np.ndarray = cells[nearest]
    except (OSError, ValueError, IndexError):
        log.exception("icon.read_failed", file=path.name)
        return None
    return gridded


def read_cells(path: Path) -> np.ndarray:
    """The value of every cell in a GRIB2 file with one field; NaN where there is none."""
    with MemoryFile(_with_plain_grid(path.read_bytes()), ext=".grib2") as memory:
        with memory.open() as data:
            values: np.ndarray = data.read(1).astype(np.float32).ravel()
            if data.nodata is not None:
                values[values == np.float32(data.nodata)] = np.nan
    return values


def _with_plain_grid(content: bytes) -> bytes:
    """The same message, its cells described as rows and columns of a made-up grid."""
    if content[:4] != b"GRIB" or content[7] != 2:
        raise ValueError("not a GRIB2 file")
    sections: list[bytes] = []
    at = _INDICATOR
    while content[at : at + 4] != _END:
        size = int.from_bytes(content[at : at + 4], "big")
        section = content[at : at + size]
        if size < 5 or len(section) < size:
            raise ValueError("GRIB2 file is cut off")
        sections.append(_plain_grid(section) if section[4] == _GRID_SECTION else section)
        at += size
    body = b"".join(sections) + _END
    return content[:8] + struct.pack(">Q", _INDICATOR + len(body)) + body


def _plain_grid(section: bytes) -> bytes:
    """Grid template 3.0, rows and columns of latitude and longitude, for as many cells."""
    cells, template = struct.unpack(">I", section[6:10])[0], section[12] << 8 | section[13]
    if template != _UNSTRUCTURED or cells == 0:
        raise ValueError(f"unexpected GRIB2 grid template {template}")
    rows = next(n for n in range(math.isqrt(cells), 0, -1) if cells % n == 0)
    columns = cells // rows
    step = 1000  # millionths of a degree; the positions come from the other files
    plain = bytearray(72)
    struct.pack_into(">IBBIBBH", plain, 0, len(plain), _GRID_SECTION, 0, cells, 0, 0, 0)
    plain[14] = 6  # a round earth
    struct.pack_into(">IIII", plain, 30, columns, rows, 0, 0xFFFFFFFF)
    struct.pack_into(">IIB", plain, 46, step * rows, 0, 0x30)
    struct.pack_into(">IIII", plain, 55, step, step * columns, step, step)
    return bytes(plain)


def _nearest_cells(lats: np.ndarray, lons: np.ndarray) -> tuple[np.ndarray, Affine]:
    """For every point of our grid the index of the closest cell, and where the grid lies.

    Cells go into boxes of two by two points, so a point only needs to look at its
    own box and the eight around it.
    """
    if lats.shape != lons.shape:
        raise ValueError("latitudes and longitudes differ in number")
    lon_min, lat_min, lon_max, lat_max = _AREA
    height = round((lat_max - lat_min) / _STEP_LAT)
    width = round((lon_max - lon_min) / _STEP_LON)
    transform = Affine(_STEP_LON, 0, lon_min, 0, -_STEP_LAT, lat_max)

    box_rows, box_cols = height // 2 + 3, width // 2 + 3
    rows = np.floor((lat_max - lats) / (2 * _STEP_LAT)).astype(np.int64) + 1
    cols = np.floor((lons - lon_min) / (2 * _STEP_LON)).astype(np.int64) + 1
    inside = np.flatnonzero((rows >= 0) & (rows < box_rows) & (cols >= 0) & (cols < box_cols))
    box = rows[inside] * box_cols + cols[inside]
    order = np.argsort(box, kind="stable")
    box, cells = box[order], inside[order]
    # The place of each cell within its box gives one table of cells per box.
    starts = np.flatnonzero(np.r_[True, box[1:] != box[:-1]]) if len(box) else np.array([], int)
    place = np.arange(len(box)) - np.repeat(starts, np.diff(np.r_[starts, len(box)]))
    table = np.full((box_rows * box_cols, int(place.max(initial=0)) + 1), -1, dtype=np.int64)
    table[box, place] = cells

    row, col = np.mgrid[0:height, 0:width]
    lat = lat_max - (row + 0.5) * _STEP_LAT
    lon = lon_min + (col + 0.5) * _STEP_LON
    shrink = np.cos(np.radians(lat))
    best = np.full((height, width), np.inf)
    nearest = np.full((height, width), -1, dtype=np.int64)
    for d_row in (-1, 0, 1):
        for d_col in (-1, 0, 1):
            around = (row // 2 + 1 + d_row) * box_cols + col // 2 + 1 + d_col
            for candidate in np.moveaxis(table[around], -1, 0):
                distance = (lats[candidate] - lat) ** 2 + ((lons[candidate] - lon) * shrink) ** 2
                closer = (candidate >= 0) & (distance < best)
                best[closer] = distance[closer]
                nearest[closer] = candidate[closer]
    if (nearest < 0).any():
        raise ValueError("the model does not cover the whole area")
    return nearest, transform


__all__ = ["read_cells", "read_icon_run"]
