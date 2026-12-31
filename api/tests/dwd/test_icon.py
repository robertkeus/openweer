"""ICON-D2: reading a run, and fetching it."""

from __future__ import annotations

from collections.abc import Callable
from datetime import UTC, datetime, timedelta
from pathlib import Path

import httpx
import numpy as np
import pytest

from openweer.dwd.icon import (
    ICON_HOURS,
    icon_folder,
    icon_runs,
    latest_icon_run,
    rain_filename,
    run_name,
    run_urls,
)
from openweer.dwd.icon_worker import DwdIconLoop
from openweer.tiler.icon_grib import read_cells, read_icon_run
from tests.dwd.icon import EAST, grib, write_run

START = datetime(2026, 12, 31, 9, tzinfo=UTC)
NOW = START + timedelta(hours=1, minutes=10)


def test_an_hour_is_the_difference_of_two_totals(tmp_path: Path) -> None:
    run = write_run(tmp_path, START, {1: 0.5, 2: 0.5 + 2.0 * EAST, 3: 2.5})
    images = read_icon_run(run)
    assert [i.valid_at for i in images] == [START + timedelta(hours=h) for h in (2, 3)]

    second = images[0]
    row = round((second.transform.f - 48.14) / -second.transform.e)
    munich = round((11.58 - second.transform.c) / second.transform.a)
    freiburg = round((7.85 - second.transform.c) / second.transform.a)
    assert second.mm_per_h[row, munich] == pytest.approx(2.0, abs=1e-3)
    assert second.mm_per_h[row, freiburg] == pytest.approx(0.0, abs=1e-3)
    # In the west the total went up, in the east it stayed the same.
    assert images[1].mm_per_h[row, munich] == pytest.approx(0.0, abs=1e-3)
    assert not np.isnan(second.mm_per_h).any()


def test_a_missing_or_broken_hour_leaves_a_gap(tmp_path: Path) -> None:
    run = write_run(tmp_path, START, {h: float(h) for h in range(1, 7)})
    (run / rain_filename(3)).write_bytes(b"GRIB\0\0\0\x02cut off")
    hours = [round((i.valid_at - START) / timedelta(hours=1)) for i in read_icon_run(run)]
    assert hours == [2, 5, 6]


@pytest.mark.parametrize("content", [b"", b"<html>", grib(np.ones(12), template=0)])
def test_refuses_what_it_does_not_know(tmp_path: Path, content: bytes) -> None:
    path = tmp_path / "x.grib2"
    path.write_bytes(content)
    with pytest.raises(ValueError):
        read_cells(path)


# ---- fetching ----


def _loop(data_dir: Path, answer: Callable[[httpx.Request], httpx.Response]) -> DwdIconLoop:
    http = httpx.AsyncClient(transport=httpx.MockTransport(answer))
    return DwdIconLoop(data_dir=data_dir, http=http, now=lambda: NOW)


def test_addresses() -> None:
    urls = run_urls(START)
    assert len(urls) == len(ICON_HOURS) + 2
    assert urls[rain_filename(12)] == (
        "https://opendata.dwd.de/weather/nwp/v1/m/icon-d2/p/TOT_PREC"
        "/r/2026-12-31T09%3A00/s/PT012H00M.grib2"
    )


async def test_fetches_the_newest_run_once(tmp_path: Path) -> None:
    asked: list[str] = []

    def answer(request: httpx.Request) -> httpx.Response:
        asked.append(str(request.url))
        return httpx.Response(200, content=b"x")

    loop = _loop(tmp_path, answer)
    run = await loop.tick()
    assert run == icon_folder(tmp_path) / run_name(START) == latest_icon_run(icon_folder(tmp_path))
    assert {p.name for p in run.iterdir()} == set(run_urls(START))
    assert sorted(asked) == sorted(run_urls(START).values())
    assert await loop.tick() is None
    assert len(asked) == len(run_urls(START))


async def test_takes_the_previous_run_while_the_newest_is_not_complete(tmp_path: Path) -> None:
    def answer(request: httpx.Request) -> httpx.Response:
        incomplete = "T09" in request.url.path and "PT030H" in request.url.path
        return httpx.Response(404 if incomplete else 200, content=b"x")

    run = await _loop(tmp_path, answer).tick()
    assert run is not None
    assert run.name == run_name(START - timedelta(hours=3))
    assert [p.name for p in icon_folder(tmp_path).iterdir()] == [run.name]


async def test_a_failure_halfway_leaves_nothing_behind(tmp_path: Path) -> None:
    def answer(request: httpx.Request) -> httpx.Response:
        return httpx.Response(500 if "PT007H" in request.url.path else 200, content=b"x")

    with pytest.raises(httpx.HTTPStatusError):
        await _loop(tmp_path, answer).tick()
    assert list(icon_folder(tmp_path).iterdir()) == []


async def test_keeps_two_runs(tmp_path: Path) -> None:
    folder = icon_folder(tmp_path)
    for hours in (3, 6, 9):
        (folder / run_name(START - timedelta(hours=hours))).mkdir(parents=True)
    await _loop(tmp_path, lambda _: httpx.Response(200, content=b"x")).tick()
    assert [r.name for r in icon_runs(folder)] == ["2026123106", "2026123109"]
