"""The UK radar: reading it, and where the rain goes from there."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from pathlib import Path

import numpy as np
import pytest

from openweer.grids.store import UK_RADAR, grid_for
from openweer.metoffice.radar import radar_files, radar_folder
from openweer.tiler.radar_uk import read_radar_uk, uk_radar_at, uk_rain_from
from tests.metoffice.files import EDINBURGH, LONDON, cell, quarter, showers, write_radar

AT = datetime(2026, 12, 31, 12, 0, tzinfo=UTC)


def test_reads_rain_dry_and_missing(tmp_path: Path) -> None:
    grid = np.zeros((1400, 850), dtype=np.float32)
    grid[cell(*EDINBURGH)] = 4.5
    london = cell(*LONDON)
    image = read_radar_uk(write_radar(tmp_path, AT, grid, missing_from_row=london[0]))[0]
    assert image.valid_at == AT
    assert image.mm_per_h[cell(*EDINBURGH)] == pytest.approx(4.5)
    assert image.mm_per_h[0, 0] == 0
    assert np.isnan(image.mm_per_h[london])


def test_follows_the_showers(tmp_path: Path) -> None:
    write_radar(tmp_path, quarter(AT, -1), showers())
    path = write_radar(tmp_path, AT, showers(moved=(6, 9)))
    rain = uk_rain_from(path)
    assert rain is not None
    assert rain.motion.down.mean() * 15 == pytest.approx(6, abs=0.1)
    assert rain.motion.right.mean() * 15 == pytest.approx(9, abs=0.1)

    ahead = rain.at(quarter(AT, 2))
    assert ahead.valid_at == quarter(AT, 2)
    middle = np.s_[200:1200, 200:650]
    expected = showers(moved=(18, 27))[middle] > 0.1
    found = np.asarray(ahead.mm_per_h)[middle] > 0.1
    assert (expected & found).sum() / (expected | found).sum() > 0.95
    # What comes in from beyond the image is unknown, not dry.
    assert np.isnan(ahead.mm_per_h[5, 5])


def test_the_map_and_one_place_agree(tmp_path: Path) -> None:
    write_radar(tmp_path, quarter(AT, -1), showers())
    path = write_radar(tmp_path, AT, showers(moved=(6, 9)))
    rain, grid = uk_rain_from(path), grid_for(UK_RADAR, path)
    assert rain is not None
    moment = AT + timedelta(minutes=35)
    image = rain.at(moment)
    values = []
    for lat in np.arange(50.5, 58.0, 0.5):
        for lon in np.arange(-5.0, 1.0, 0.5):
            value = grid.moved_to(lat, lon, moment)
            assert value == pytest.approx(float(image.mm_per_h[cell(lat, lon)]), abs=0.006)
            values.append(value)
    assert any(values)
    assert grid.moved_to(20.0, 0.0, moment) is None


def test_stands_still_without_a_second_image(tmp_path: Path) -> None:
    write_radar(tmp_path, quarter(AT, -4), showers())  # an hour older: too far apart
    rain = uk_rain_from(write_radar(tmp_path, AT, showers(moved=(6, 9))))
    assert rain is not None
    assert not rain.motion.down.any()
    assert not rain.motion.right.any()


def test_a_broken_image_is_no_image(tmp_path: Path) -> None:
    path = write_radar(tmp_path, AT, 1.0)
    path.write_bytes(b"cut off")
    assert uk_rain_from(path) is None
    assert uk_rain_from(path.with_name("202612311215_uk_radar.h5")) is None


def test_picks_the_last_image_before_a_moment(tmp_path: Path) -> None:
    folder = radar_folder(tmp_path)
    first = write_radar(tmp_path, AT, 0.0)
    second = write_radar(tmp_path, quarter(AT, 1), 0.0)
    (folder / "notes.h5").touch()
    assert [p for _, p in radar_files(folder)] == [first, second]
    assert uk_radar_at(radar_files(folder), AT + timedelta(minutes=10)) == first
    assert uk_radar_at(radar_files(folder), quarter(AT, 1)) == second
    assert uk_radar_at(radar_files(folder), AT - timedelta(minutes=5)) is None
    assert uk_radar_at(radar_files(folder), AT + timedelta(hours=4)) is None
    assert uk_radar_at(radar_files(tmp_path / "none"), AT) is None
