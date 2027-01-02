"""The grid file gives back what was in the weather file, cell by cell."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from pathlib import Path

import numpy as np
import pytest
from affine import Affine
from rasterio.crs import CRS

from openweer.grids.file import open_grid, write_grid
from openweer.tiler.radar_hdf5 import RadarSubImage
from openweer.tiler.radar_motion import Motion

AT = datetime(2027, 1, 2, 8, tzinfo=UTC)
# One cell per degree, with the middle of the first at 50 north and 0 east.
TRANSFORM = Affine(1.0, 0, 0.0, 0, -1.0, 50.0)


def _images(values: np.ndarray) -> list[RadarSubImage]:
    return [
        RadarSubImage(
            f"step{i}", AT + timedelta(minutes=5 * i), image, TRANSFORM, CRS.from_epsg(4326)
        )
        for i, image in enumerate(values)
    ]


@pytest.mark.parametrize("kind", [np.float16, np.float32])
def test_every_cell_at_every_moment(tmp_path: Path, kind: type) -> None:
    values = np.random.default_rng(1).gamma(0.5, 4.0, (3, 6, 5)).astype(kind)
    values[1, 2, 3] = np.nan
    values[2, 0, 0] = 0.0
    write_grid(tmp_path / "a.grid", _images(values))
    grid = open_grid(tmp_path / "a.grid")
    assert grid.times == tuple(AT + timedelta(minutes=m) for m in (0, 5, 10))
    for row in range(6):
        for col in range(5):
            found = [np.nan if v is None else v for v in grid.at(50.0 - row, float(col))]
            assert found == pytest.approx(values[:, row, col], abs=0.0051, nan_ok=True)
    assert grid.at(48.0, 3.0)[1] is None
    assert grid.at(50.0, 0.0)[2] == 0.0


def test_outside_the_grid_there_is_no_data(tmp_path: Path) -> None:
    write_grid(tmp_path / "a.grid", _images(np.ones((2, 6, 5), dtype=np.float32)))
    grid = open_grid(tmp_path / "a.grid")
    for lat, lon in ((51.0, 0.0), (44.0, 0.0), (50.0, -1.0), (50.0, 5.0)):
        assert grid.at(lat, lon) == [None, None]


def test_extreme_values_stay_in_range(tmp_path: Path) -> None:
    values = np.array([[[-0.2, 655.34, 9000.0, np.inf]]], dtype=np.float32)
    write_grid(tmp_path / "a.grid", _images(values))
    grid = open_grid(tmp_path / "a.grid")
    assert [grid.at(50.0, lon)[0] for lon in range(4)] == [0.0, 655.34, 655.34, 655.34]


def test_rain_that_moves(tmp_path: Path) -> None:
    values = np.zeros((1, 16, 16), dtype=np.float32)
    values[0, 4, 4] = 3.0
    motion = Motion(np.full((2, 2), 0.1), np.full((2, 2), 0.2))  # cells per minute
    write_grid(tmp_path / "a.grid", _images(values), motion)
    grid = open_grid(tmp_path / "a.grid")
    later = AT + timedelta(minutes=10)
    assert grid.moved_to(50.0 - 5, 6.0, later) == 3.0
    assert grid.moved_to(50.0 - 4, 4.0, AT) == 3.0
    assert grid.moved_to(50.0 - 4, 4.0, later) == 0.0
    assert grid.moved_to(50.0, 0.0, later) is None  # came from outside


def test_images_on_different_grids_are_refused(tmp_path: Path) -> None:
    images = _images(np.ones((1, 2, 2))) + _images(np.ones((1, 3, 3)))
    with pytest.raises(ValueError, match="one grid"):
        write_grid(tmp_path / "a.grid", images)
    assert list(tmp_path.iterdir()) == []


def test_a_file_that_is_cut_off_or_something_else(tmp_path: Path) -> None:
    write_grid(tmp_path / "a.grid", _images(np.ones((2, 6, 5), dtype=np.float32)))
    content = (tmp_path / "a.grid").read_bytes()
    (tmp_path / "b.grid").write_bytes(content[:-4])
    with pytest.raises(ValueError, match="cut off"):
        open_grid(tmp_path / "b.grid").at(45.0, 4.0)
    (tmp_path / "c.grid").write_bytes(b"something else")
    with pytest.raises(ValueError, match="not a grid"):
        open_grid(tmp_path / "c.grid")
