"""The file itself: a short description, then per cell the rain at every moment.

Rain is kept in hundredths of mm/h. Nothing of it stays in memory but the description;
the system keeps what is read often, and takes that memory back when it needs it.
"""

from __future__ import annotations

import json
import os
import struct
import uuid
from collections.abc import Sequence
from dataclasses import dataclass
from datetime import datetime, timedelta
from functools import lru_cache
from pathlib import Path

import numpy as np
from affine import Affine
from rasterio.warp import transform as warp_transform

from openweer.tiler.radar_hdf5 import RadarSubImage
from openweer.tiler.radar_motion import Motion, came_from

_MAGIC = b"OWGRID1\n"
_LENGTH = struct.Struct("<I")
_PER_MM = 100
_NO_DATA = 65535
_MOST = 65534
_VALUE = np.dtype("<u2")
_MOTION = np.dtype("<f8")


@dataclass(frozen=True, slots=True)
class Grid:
    """The description of one file. Without moments the weather file was unreadable."""

    path: Path
    times: tuple[datetime, ...]
    shape: tuple[int, int]
    transform: Affine
    crs: str
    start: int  # of the values, in bytes
    motion: Motion | None

    def at(self, lat: float, lon: float) -> list[float | None]:
        """mm/h at every moment. None where there is no data: that is not "dry"."""
        cell = self._cell(lat, lon)
        return self._read(*cell) if cell is not None else [None] * len(self.times)

    def moved_to(self, lat: float, lon: float, moment: datetime) -> float | None:
        """mm/h when the only image in here moves on until `moment`, as it does on the map."""
        cell = self._cell(lat, lon)
        if cell is None or self.motion is None:
            return None
        minutes = (moment - self.times[0]) / timedelta(minutes=1)
        row, col = came_from(self.motion, *cell, minutes)
        return self._read(row, col)[0] if self._has(row, col) else None

    def _cell(self, lat: float, lon: float) -> tuple[int, int] | None:
        if not self.times:
            return None
        x, y = _project(self.crs, lat, lon)
        col = round((x - self.transform.c) / self.transform.a)
        row = round((y - self.transform.f) / self.transform.e)
        return (row, col) if self._has(row, col) else None

    def _has(self, row: int, col: int) -> bool:
        return 0 <= row < self.shape[0] and 0 <= col < self.shape[1]

    def _read(self, row: int, col: int) -> list[float | None]:
        size = len(self.times) * _VALUE.itemsize
        file = os.open(self.path, os.O_RDONLY)
        try:
            raw = os.pread(file, size, self.start + (row * self.shape[1] + col) * size)
        finally:
            os.close(file)
        if len(raw) != size:
            raise ValueError(f"{self.path.name} is cut off")
        values = np.frombuffer(raw, _VALUE).tolist()
        return [None if value == _NO_DATA else value / _PER_MM for value in values]


@lru_cache(maxsize=256)
def _project(crs: str, lat: float, lon: float) -> tuple[float, float]:
    """One place in the projection of a grid. The same for every file of one radar."""
    xs, ys = warp_transform("EPSG:4326", crs, [lon], [lat])
    return xs[0], ys[0]


def write_grid(path: Path, images: Sequence[RadarSubImage], motion: Motion | None = None) -> None:
    """All `images`, oldest first and on one grid. Appears whole or not at all."""
    head: dict[str, object] = {"times": [image.valid_at.isoformat() for image in images]}
    if images:
        first = images[0]
        if any((i.mm_per_h.shape, i.transform) != (first.mm_per_h.shape, first.transform)
               for i in images):  # fmt: skip
            raise ValueError("the images are not on one grid")
        head |= {
            "shape": first.mm_per_h.shape,
            "transform": first.transform[:6],
            "crs": first.crs.to_wkt(),
            "motion": motion.down.shape if motion is not None else None,
        }
    described = json.dumps(head).encode()
    path.parent.mkdir(parents=True, exist_ok=True)
    partial = path.with_name(f"{path.name}.{uuid.uuid4().hex}.part")
    try:
        with partial.open("wb") as out:
            out.write(_MAGIC + _LENGTH.pack(len(described)) + described)
            if motion is not None:
                out.write(motion.down.astype(_MOTION).tobytes())
                out.write(motion.right.astype(_MOTION).tobytes())
            if images:
                out.write(_by_place(images).data)
        os.replace(partial, path)
    finally:
        partial.unlink(missing_ok=True)


def _by_place(images: Sequence[RadarSubImage]) -> np.ndarray:
    values = np.empty((*images[0].mm_per_h.shape, len(images)), dtype=_VALUE)
    for step, image in enumerate(images):
        scaled = np.rint(image.mm_per_h.astype(np.float32) * _PER_MM)
        missing = np.isnan(scaled)
        scaled[missing] = 0
        values[:, :, step] = np.clip(scaled, 0, _MOST)
        values[:, :, step][missing] = _NO_DATA
    return values


@lru_cache(maxsize=128)
def open_grid(path: Path) -> Grid:
    """Reads the description once; a file never changes."""
    with path.open("rb") as file:
        if file.read(len(_MAGIC)) != _MAGIC:
            raise ValueError(f"{path.name} is not a grid")
        head = json.loads(file.read(_LENGTH.unpack(file.read(_LENGTH.size))[0]))
        times = tuple(datetime.fromisoformat(at) for at in head["times"])
        if not times:
            return Grid(path, (), (0, 0), Affine.identity(), "", 0, None)
        motion = None
        if head["motion"] is not None:
            rows, cols = head["motion"]
            size = rows * cols * _MOTION.itemsize
            down, right = (
                np.frombuffer(file.read(size), _MOTION).reshape(rows, cols) for _ in range(2)
            )
            motion = Motion(down, right)
        rows, cols = head["shape"]
        transform = Affine(*head["transform"])
        return Grid(path, times, (rows, cols), transform, head["crs"], file.tell(), motion)


__all__ = ["Grid", "open_grid", "write_grid"]
