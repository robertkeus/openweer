"""Reading DWD's tar, and finding the right file."""

from __future__ import annotations

import io
import tarfile
from datetime import UTC, datetime, timedelta
from pathlib import Path

import numpy as np
import pytest

from openweer.dwd.radar import rv_file_for, rv_filename, rv_files, rv_moment
from openweer.forecast.rain_2h import sample_grid
from openweer.grids.store import DWD_NOWCAST, DWD_OBSERVED, grid_for
from openweer.tiler.radar_dwd import read_radar_dwd
from tests.dwd.rv import write_rv

AT = datetime(2026, 12, 31, 10, 45, tzinfo=UTC)
MUNICH = (48.14, 11.58)


def test_reads_every_step_in_mm_per_hour(tmp_path: Path) -> None:
    path = write_rv(tmp_path, AT, raw=251)
    moments = [AT + timedelta(minutes=m) for m in (0, 5, 10)]
    assert [s.valid_at for s in read_radar_dwd(path)] == moments
    samples = sample_grid(grid_for(DWD_NOWCAST, path), *MUNICH, AT)
    assert [s.valid_at for s in samples] == moments
    assert [s.mm_per_h for s in samples] == pytest.approx([3.0, 3.0, 3.0], abs=0.01)


def test_dry_is_zero_and_out_of_reach_is_no_data(tmp_path: Path) -> None:
    path = write_rv(tmp_path, AT, nodata_at=MUNICH)
    [step] = read_radar_dwd(path, first_only=True)
    assert np.isnan(step.mm_per_h).sum() == 1
    grid = grid_for(DWD_OBSERVED, path)
    assert sample_grid(grid, *MUNICH, AT) == []
    assert [s.mm_per_h for s in sample_grid(grid, 52.52, 13.4, AT)] == [0.0]


def test_other_members_are_ignored(tmp_path: Path) -> None:
    path = tmp_path / rv_filename(AT)
    with tarfile.open(path, "w") as tar:
        for name in ("../../evil", "composite_rv_20261231_1045_000-hd5/../x", "README"):
            info = tarfile.TarInfo(name)
            info.size = 3
            tar.addfile(info, io.BytesIO(b"abc"))
    assert read_radar_dwd(path) == []


def test_a_cut_off_file_is_an_error(tmp_path: Path) -> None:
    path = write_rv(tmp_path, AT)
    path.write_bytes(path.read_bytes()[:700])
    with pytest.raises((tarfile.TarError, OSError)):
        read_radar_dwd(path)


@pytest.mark.parametrize(
    "name", ["composite_rv_LATEST.tar", "composite_rv_20261399_9999.tar", "../a.tar", "a.part"]
)
def test_other_names_have_no_moment(name: str) -> None:
    assert rv_moment(name) is None


def test_picks_the_newest_file_that_is_not_too_old(tmp_path: Path) -> None:
    for minutes in (-20, -5, 5):
        (tmp_path / rv_filename(AT + timedelta(minutes=minutes))).touch()
    assert rv_file_for(rv_files(tmp_path), AT) == tmp_path / rv_filename(AT - timedelta(minutes=5))
    assert rv_file_for(rv_files(tmp_path), AT + timedelta(hours=1)) is None
    assert rv_file_for(rv_files(tmp_path / "missing"), AT) is None
