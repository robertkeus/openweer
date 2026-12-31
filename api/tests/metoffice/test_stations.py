"""British weather stations, as MeteoGate hands them over."""

from __future__ import annotations

import json
from datetime import UTC, datetime
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, urlsplit

import httpx
import pytest

from openweer.forecast.station_file import nearest_in_file
from openweer.knmi._security import assert_open_data_url
from openweer.metoffice.stations import (
    known_stations,
    read_stations,
    stations_url,
    uk_stations_file,
)
from openweer.metoffice.worker import UkStationLoop

NOW = datetime(2026, 12, 31, 12, 50, tzinfo=UTC)
TEN_MINUTES, HOURLY = "0-826-0-109", "0-20000-0-03772"  # Heathrow, twice


def _coverage(station: str, series: dict[str, list[float | None]], *times: str) -> dict[str, Any]:
    return {
        "metocean:wigosId": station,
        "domain": {
            "axes": {
                "x": {"values": [-0.45]},
                "y": {"values": [51.48]},
                "t": {"values": [f"2026-12-31T{t}:00Z" for t in times]},
            }
        },
        "ranges": {name: {"values": values} for name, values in series.items()},
    }


def _answer(*coverages: dict[str, Any]) -> bytes:
    return json.dumps({"type": "CoverageCollection", "coverages": coverages}).encode()


FRESH = _coverage(
    TEN_MINUTES,
    {
        "air_temperature:2.0:point:PT0S": [7.0, 7.24, None],
        "wind_speed:10.0:point:PT10M": [6.0, 6.8, 7.0],
        "relative_humidity:2.0:point:PT0S": [70.0, 69.0, 68.0],
    },
    "12:20",
    "12:30",
    "12:40",
)


def test_reads_the_newest_moment_with_a_temperature() -> None:
    older = _coverage(
        HOURLY,
        {"air_temperature:1.2:point:PT0S": [6.0], "precipitation_amount:0.0:sum:PT1H": [0.4]},
        "12:00",
    )
    unknown = _coverage("0-20000-0-99999", {"air_temperature:2.0:point:PT0S": [1.0]}, "12:00")
    found = read_stations(_answer(older, FRESH, unknown))
    assert [(o.station_name, o.station_id) for o in found] == [("Heathrow", TEN_MINUTES)]
    assert found[0].observed_at == datetime(2026, 12, 31, 12, 30, tzinfo=UTC)
    assert (found[0].temperature_c, found[0].wind_speed_mps) == (7.2, 6.8)
    assert found[0].rainfall_1h_mm is None

    rain = read_stations(_answer(older))[0]
    assert (rain.rainfall_1h_mm, rain.temperature_c) == (0.4, 6.0)


def test_a_station_without_a_temperature_is_left_out() -> None:
    silent = _coverage(TEN_MINUTES, {"wind_speed:10.0:point:PT10M": [6.0]}, "12:20")
    assert read_stations(_answer(silent)) == []


def test_asks_for_the_uk_only() -> None:
    url = assert_open_data_url(stations_url(NOW))
    query = parse_qs(urlsplit(url).query)
    assert query["coords"][0].startswith("POLYGON((-8.7 49.8,2.4 49.8,")
    assert query["datetime"] == ["2026-12-31T10:50:00Z/.."]


def test_names_are_readable_and_without_mountain_tops() -> None:
    names = {str(s["name"]) for s in known_stations().values()}
    assert {"London, St James's Park", "Lerwick", "Aldergrove"} <= names
    assert not any("_" in n or n.isupper() or "Cairngorm" in n for n in names)


@pytest.mark.parametrize("answer", [httpx.Response(500), httpx.Response(200, content=b"<html>")])
async def test_a_failure_keeps_the_last_reports(tmp_path: Path, answer: httpx.Response) -> None:
    answers = [
        httpx.Response(200, content=_answer(FRESH)),
        httpx.Response(200, content=_answer()),
        answer,
    ]
    http = httpx.AsyncClient(transport=httpx.MockTransport(lambda _: answers.pop(0)))
    loop = UkStationLoop(data_dir=tmp_path, http=http, now=lambda: NOW)
    assert await loop.tick() == 1
    assert await loop.tick() == 0
    with pytest.raises((httpx.HTTPError, ValueError)):
        await loop.tick()
    found = nearest_in_file(uk_stations_file(tmp_path), 51.51, -0.13, now=NOW)
    assert found is not None
    assert found.distance_km == pytest.approx(22, abs=1)
