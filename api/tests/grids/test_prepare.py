"""Making grids ahead of time, once, and what is used in the meantime."""

from __future__ import annotations

import os
import time
from datetime import UTC, datetime, timedelta
from pathlib import Path

import numpy as np
import pytest
from affine import Affine
from rasterio.crs import CRS

from openweer.dwd.icon import icon_folder
from openweer.dwd.radar import rv_folder
from openweer.forecast.rain_2h import sample_rain_nowcasts
from openweer.forecast.rain_history import sample_rain_history
from openweer.grids import store
from openweer.grids.latest import latest_nowcast
from openweer.grids.prepare import missing_grids, prepare
from openweer.grids.store import DWD_OBSERVED, KNMI_NOWCAST, KNMI_OBSERVED, grid_for, grid_path
from openweer.ingest.grid_loop import GridLoop
from openweer.ingest.storage import IngestStorage, ManifestEntry
from openweer.knmi.datasets import get_dataset
from openweer.tiler.radar_hdf5 import RadarSubImage
from tests.dwd.icon import write_run
from tests.dwd.rv import write_rv
from tests.metoffice.files import write_radar
from tests.test_rain_2h_multi import _make_radar

AT = datetime(2027, 1, 2, 8, tzinfo=UTC)


def _knmi(data_dir: Path, at: datetime, pv: int = 100) -> Path:
    spec = get_dataset("radar_forecast")
    storage = IngestStorage(data_dir)
    path = storage.raw_path(spec, f"RAD_NL25_RAC_FM_{at:%Y%m%d%H%M}.h5")
    path.parent.mkdir(parents=True, exist_ok=True)
    _make_radar(path, at=at, pv=pv)
    storage.write_manifest(
        spec,
        ManifestEntry(
            dataset_name=spec.name,
            dataset_version=spec.version,
            filename=path.name,
            bytes_written=1,
        ),
    )
    return path


def test_makes_one_of_each_and_then_nothing(tmp_path: Path) -> None:
    _knmi(tmp_path, AT)
    write_rv(rv_folder(tmp_path), AT)
    write_radar(tmp_path, AT, 1.0)
    write_run(icon_folder(tmp_path), AT, {1: 0.5, 2: 1.0})
    assert prepare(tmp_path) == 6  # both radars twice: the forecast and the observation
    assert missing_grids(tmp_path) == []
    assert prepare(tmp_path) == 0


def test_clears_the_past_and_does_not_make_it_again(tmp_path: Path) -> None:
    made = {}
    for minutes in (-180, -10, -5, 0):
        made[minutes] = _knmi(tmp_path, AT + timedelta(minutes=minutes))
        prepare(tmp_path)
    for kind, kept in ((KNMI_OBSERVED, [-10, -5, 0]), (KNMI_NOWCAST, [-5, 0])):
        assert [m for m, path in made.items() if grid_path(kind, path).exists()] == kept
    assert missing_grids(tmp_path) == []


def test_a_grid_goes_with_its_file(tmp_path: Path) -> None:
    path = write_rv(rv_folder(tmp_path), AT)
    prepare(tmp_path)
    path.unlink()
    write_rv(rv_folder(tmp_path), AT + timedelta(minutes=5))
    prepare(tmp_path)
    assert not grid_path(DWD_OBSERVED, path).exists()


def test_a_broken_file_is_tried_once(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    path = _knmi(tmp_path, AT)
    path.write_bytes(b"cut off")
    assert grid_for(KNMI_NOWCAST, path).times == ()
    monkeypatch.setattr(store, "write_grid", lambda *_: pytest.fail("tried again"))
    assert grid_for(KNMI_NOWCAST, path).times == ()


def test_nobody_waits_for_a_new_file(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(store, "GRACE_S", 60.0)
    storage = IngestStorage(tmp_path)
    first = _knmi(tmp_path, AT)
    assert latest_nowcast(storage) == first  # there is nothing else
    prepare(tmp_path)
    second = _knmi(tmp_path, AT + timedelta(minutes=5))
    assert latest_nowcast(storage) == first
    grid_for(KNMI_NOWCAST, second)
    assert latest_nowcast(storage) == second


def test_goes_on_when_grids_are_not_made_in_time(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(store, "GRACE_S", 60.0)
    _knmi(tmp_path, AT)
    prepare(tmp_path)
    second = _knmi(tmp_path, AT + timedelta(minutes=5))
    os.utime(second, (time.time() - 61,) * 2)
    assert latest_nowcast(IngestStorage(tmp_path)) == second


async def test_the_loop_makes_them_in_another_process(tmp_path: Path) -> None:
    path = _knmi(tmp_path, AT)
    assert await GridLoop(tmp_path).tick()
    assert grid_path(KNMI_NOWCAST, path).exists()
    assert missing_grids(tmp_path) == []


async def test_the_loop_says_when_the_process_fails(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    _knmi(tmp_path, AT)
    monkeypatch.setattr("sys.executable", "/usr/bin/false")
    assert not await GridLoop(tmp_path).tick()


def test_keeps_what_answers_need_while_knmi_is_behind(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """The answer starts at KNMI's last file, however far the others have gone on."""
    knmi = _knmi(tmp_path, AT)
    for minutes in range(-180, 65, 5):
        write_rv(rv_folder(tmp_path), AT + timedelta(minutes=minutes), raw=101, steps=(0,))
    for quarters in range(-8, 5):
        write_radar(tmp_path, AT + timedelta(minutes=15 * quarters), 1.0)
    prepare(tmp_path)
    monkeypatch.setattr(store, "write_grid", lambda *_: pytest.fail("made by a visitor"))
    for lat, lon in ((52.52, 13.4), (51.51, -0.13)):
        past = sample_rain_history(knmi.parent, lat=lat, lon=lon, analysis_at=AT, data_dir=tmp_path)
        assert len(past) == 24
        assert sample_rain_nowcasts(knmi, [(lat, lon)], data_dir=tmp_path)[0].samples


def test_a_grid_that_was_cleared_is_made_again(tmp_path: Path) -> None:
    path = _knmi(tmp_path, AT)
    before = grid_for(KNMI_NOWCAST, path).at(52.1, 5.18)
    grid_path(KNMI_NOWCAST, path).unlink()
    assert grid_for(KNMI_NOWCAST, path).at(52.1, 5.18) == before


def test_images_that_do_not_fit_together_are_no_images(tmp_path: Path) -> None:
    images = [
        RadarSubImage("x", AT, np.ones((size, size)), Affine.identity(), CRS.from_epsg(4326))
        for size in (3, 4)
    ]
    kind = store.Kind("mixed", lambda _: (images, None))
    assert grid_for(kind, tmp_path / "a.h5").times == ()
