"""KNMI or DWD: which one counts, on the map and for a place."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from pathlib import Path

import numpy as np
from affine import Affine
from rasterio.crs import CRS
from rasterio.warp import transform

from openweer.tiler.manifest import ManifestStore
from openweer.tiler.pipeline import FramePlan, RadarTilePipeline
from openweer.tiler.radar_choice import combine_warped, dwd_steps, is_knmi_area
from openweer.tiler.radar_dwd import read_radar_dwd
from openweer.tiler.radar_hdf5 import RadarSubImage
from tests.dwd.rv import write_rv

AT = datetime(2026, 12, 31, 10, 45, tzinfo=UTC)


def test_places_and_their_radar() -> None:
    assert is_knmi_area(52.37, 4.89)  # Amsterdam
    assert is_knmi_area(53.48, 7.2)  # Rottum side of the Ems
    assert not is_knmi_area(52.52, 13.4)  # Berlin
    assert not is_knmi_area(51.51, 7.47)  # Dortmund


def test_the_last_step_stands_in_while_dwd_is_one_round_behind(tmp_path: Path) -> None:
    write_rv(tmp_path, AT - timedelta(minutes=5), steps=(0, 5, 10))
    moments = [AT + timedelta(minutes=m) for m in (0, 5, 10, 60)]
    steps = dwd_steps(tmp_path, moments, read_radar_dwd)
    assert list(steps) == moments[:3]
    assert all(step.valid_at == moment for moment, step in steps.items())
    assert steps[moments[0]].name.endswith("_005-hd5")
    assert steps[moments[2]].name.endswith("_010-hd5")


def test_without_german_files_there_are_no_steps(tmp_path: Path) -> None:
    assert dwd_steps(None, [AT], read_radar_dwd) == {}
    assert dwd_steps(tmp_path, [AT], read_radar_dwd) == {}


def test_the_map_and_the_place_agree_on_the_line() -> None:
    """One row of pixels across the border at 52 degrees north."""
    lons = np.linspace(6.5, 8.0, 31)
    xs, ys = transform("EPSG:4326", "EPSG:3857", lons.tolist(), [52.0] * 31)
    step = xs[1] - xs[0]
    grid = Affine(step, 0, xs[0] - step / 2, 0, -step, ys[0] + step / 2)
    out = combine_warped(np.full((1, 31), 1.0), np.full((1, 31), 2.0), grid)[0]
    assert out.tolist() == [1.0 if is_knmi_area(52.0, lon) else 2.0 for lon in lons]


def test_knmi_fills_what_dwd_cannot_see() -> None:
    x, y = transform("EPSG:4326", "EPSG:3857", [9.0], [52.0])
    grid = Affine(1000, 0, x[0], 0, -1000, y[0])
    out = combine_warped(np.array([[1.0, 1.0]]), np.array([[np.nan, 2.0]]), grid)
    assert out.tolist() == [[1.0, 2.0]]


def _tiles(tmp_path: Path, german: RadarSubImage | None) -> int:
    dry = RadarSubImage(
        name="image1",
        valid_at=AT,
        mm_per_h=np.zeros((10, 10), dtype=np.float32),
        transform=Affine(0.5, 0, 3, 0, -0.5, 54),
        crs=CRS.from_epsg(4326),
    )
    pipeline = RadarTilePipeline(
        tiles_dir=tmp_path / "tiles",
        staging_dir=tmp_path / "staging",
        manifest=ManifestStore(tmp_path / "frames.json"),
        zoom_levels=(6,),
    )
    pipeline._render_one(FramePlan(dry, "20261231T1045Z", "observed", 5, german))
    return len(list((tmp_path / "tiles").rglob("*.png")))


def test_german_rain_reaches_the_map(tmp_path: Path) -> None:
    [rain] = read_radar_dwd(write_rv(tmp_path, AT, raw=251), first_only=True)
    assert _tiles(tmp_path / "with", rain) > 0
    assert _tiles(tmp_path / "without", None) == 0


def test_a_broken_german_file_leaves_the_knmi_map(tmp_path: Path) -> None:
    path = write_rv(tmp_path / "dwd", AT)
    path.write_bytes(b"cut off")
    pipeline = RadarTilePipeline(
        tiles_dir=tmp_path / "tiles",
        staging_dir=tmp_path / "staging",
        manifest=ManifestStore(tmp_path / "frames.json"),
        dwd_dir=tmp_path / "dwd",
    )
    knmi = RadarSubImage("image1", AT, np.zeros((2, 2)), Affine.identity(), CRS.from_epsg(4326))
    assert pipeline._german_images([knmi]) == [None]
