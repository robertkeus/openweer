"""Small ICON-D2 runs in the real format: GRIB2 with the cells in one long list."""

from __future__ import annotations

import struct
from collections.abc import Mapping
from datetime import datetime
from pathlib import Path

import numpy as np

from openweer.dwd.icon import LATITUDES, LONGITUDES, rain_filename, run_name

# Wide enough for the whole map, at a third of the real model's detail.
_LATS, _LONS = (
    axis.ravel() for axis in np.meshgrid(np.arange(46.9, 55.5, 0.05), np.arange(2.0, 15.6, 0.07))
)
EAST = _LONS > 10.0


def grib(values: np.ndarray, *, template: int = 101) -> bytes:
    """One field in ten-thousandths, three bytes per cell."""
    packed = np.round(values * 10_000).astype(">u4").view(np.uint8).reshape(-1, 4)[:, 1:]
    count = len(values)
    bodies = {
        1: struct.pack(">HHBBBHBBBBBBB", 78, 255, 19, 1, 1, 2026, 12, 31, 9, 0, 0, 0, 1),
        3: struct.pack(">BIBBH", 0, count, 0, 0, template) + bytes(21),
        4: struct.pack(">HHBBBBBHBBIBBIBBI", 0, 0, 1, 52, 2, 0, 0, 0, 0, 1, 0, 1, 0, 0, 255, 0, 0),
        5: struct.pack(">IHfHHBB", count, 0, 0.0, 0, 4, 24, 0),
        6: b"\xff",
        7: packed.tobytes(),
    }
    sections = b"".join(
        struct.pack(">IB", len(body) + 5, number) + body for number, body in bodies.items()
    )
    size = 16 + len(sections) + 4
    return b"GRIB\0\0\0\x02" + struct.pack(">Q", size) + sections + b"7777"


def run_files(totals: Mapping[int, np.ndarray | float]) -> dict[str, bytes]:
    """The content of a run with the rain since the start, per hour."""
    return {LATITUDES: grib(_LATS), LONGITUDES: grib(_LONS)} | {
        rain_filename(hour): grib(np.broadcast_to(np.asarray(mm, dtype=float), _LATS.shape))
        for hour, mm in totals.items()
    }


def write_run(
    folder: Path, started_at: datetime, totals: Mapping[int, np.ndarray | float]
) -> Path:
    run = folder / run_name(started_at)
    run.mkdir(parents=True)
    for name, content in run_files(totals).items():
        (run / name).write_bytes(content)
    return run
