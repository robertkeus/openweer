"""`once_per_file` — every KNMI file is read once, whoever asks."""

from __future__ import annotations

import time
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime
from pathlib import Path

import numpy as np
from affine import Affine
from rasterio.crs import CRS

from openweer.forecast.file_cache import once_per_file
from openweer.tiler.radar_hdf5 import RadarSubImage

A, B = Path("a.h5"), Path("b.h5")


def _grid(name: str) -> RadarSubImage:
    at = datetime(2026, 5, 3, tzinfo=UTC)
    return RadarSubImage(name, at, np.zeros((1, 1)), Affine.identity(), CRS.from_epsg(4326))


def test_reads_a_file_again_only_after_a_newer_one() -> None:
    reads: list[Path] = []
    read = once_per_file(lambda path: [reads.append(path) or _grid(path.name)], keep=1)
    assert [grid.name for path in (A, A, B, B, A) for grid in read(path)] == [
        "a.h5",
        "a.h5",
        "b.h5",
        "b.h5",
        "a.h5",
    ]
    assert reads == [A, B, A]


def test_a_broken_file_is_empty_and_not_tried_again() -> None:
    reads: list[Path] = []

    def broken(path: Path) -> list[RadarSubImage]:
        reads.append(path)
        raise OSError("truncated file")

    read = once_per_file(broken, keep=1)
    assert read(A) == read(A) == ()
    assert reads == [A]


def test_simultaneous_callers_share_one_read() -> None:
    reads: list[Path] = []

    def slow(path: Path) -> list[RadarSubImage]:
        reads.append(path)
        time.sleep(0.05)
        return [_grid(path.name)]

    read = once_per_file(slow, keep=1)
    with ThreadPoolExecutor(4) as pool:
        assert len({id(grids) for grids in pool.map(read, [A] * 4)}) == 1
    assert reads == [A]
