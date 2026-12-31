"""UKV, the forecast per hour, and the addresses everything is fetched from."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from pathlib import Path

import httpx
import pytest

from openweer.knmi._security import assert_open_data_url
from openweer.metoffice.radar import radar_filename, radar_folder, radar_url
from openweer.metoffice.ukv import UKV_HOURS, latest_ukv_run, ukv_filename, ukv_folder, ukv_urls
from openweer.metoffice.worker import UkRadarLoop, UkvLoop
from openweer.tiler.ukv_netcdf import read_ukv_run
from tests.metoffice.files import EDINBURGH, LONDON, write_run

START = datetime(2026, 12, 31, 9, tzinfo=UTC)


def _value(image, place: tuple[float, float]) -> float:  # type: ignore[no-untyped-def]
    from rasterio.warp import transform

    x, y = transform("EPSG:4326", image.crs, [place[1]], [place[0]])
    col = int((x[0] - image.transform.c) / image.transform.a)
    row = int((y[0] - image.transform.f) / image.transform.e)
    return float(image.mm_per_h[row, col])


def test_reads_each_hour_the_right_way_up(tmp_path: Path) -> None:
    run = write_run(tmp_path, START, {4: 1.5, 5: 3.0}, dry_north=True)
    images = read_ukv_run(run)
    assert [i.valid_at for i in images] == [START + timedelta(hours=h) for h in (4, 5)]
    assert _value(images[1], LONDON) == pytest.approx(3.0, abs=0.01)
    assert _value(images[1], EDINBURGH) == 0


def test_a_broken_hour_is_left_out(tmp_path: Path) -> None:
    run = write_run(tmp_path, START, {4: 1.0, 5: 1.0})
    (run / ukv_filename(4)).write_bytes(b"cut off")
    assert [i.name for i in read_ukv_run(run)] == ["ukv_h05"]


def test_addresses_are_real_and_allowed() -> None:
    urls = ukv_urls(START)
    assert len(urls) == len(UKV_HOURS)
    assert urls[ukv_filename(15)].endswith(
        "/uk-deterministic-2km/20261231T0900Z"
        "/20270101T0000Z-PT0015H00M-precipitation_accumulation-PT01H.nc"
    )
    assert radar_url(START).endswith(
        "/radar/2026/12/31/202612310900_ODIM_ng_radar_rainrate_composite_1km_UK.h5"
    )
    for url in (*urls.values(), radar_url(START)):
        assert assert_open_data_url(url) == url


def _http(asked: list[str], *, missing: str = "nothing") -> httpx.AsyncClient:
    def answer(request: httpx.Request) -> httpx.Response:
        asked.append(request.url.path)
        return httpx.Response(404 if missing in request.url.path else 200, content=b"x")

    return httpx.AsyncClient(transport=httpx.MockTransport(answer))


async def test_fetches_the_newest_image(tmp_path: Path) -> None:
    now = START + timedelta(minutes=18)
    loop = UkRadarLoop(data_dir=tmp_path, http=_http([], missing="0915_"), now=lambda: now)
    assert await loop.tick() == radar_folder(tmp_path) / radar_filename(START)
    assert await loop.tick() is None


async def test_waits_until_a_run_is_complete(tmp_path: Path) -> None:
    asked: list[str] = []
    now = START + timedelta(hours=3, minutes=20)
    loop = UkvLoop(data_dir=tmp_path, http=_http(asked, missing="T1200Z/"), now=lambda: now)
    run = await loop.tick()
    assert run is not None
    assert run == latest_ukv_run(ukv_folder(tmp_path))
    assert run.name == "2026123109"
    assert {p.name for p in run.iterdir()} == {ukv_filename(h) for h in UKV_HOURS}
