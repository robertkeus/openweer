"""DWD's weather stations: reading the reports and choosing one for a place."""

from __future__ import annotations

import gzip
import json
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Any

import httpx
import pytest

from openweer.dwd.station_worker import DwdStationLoop, report_files
from openweer.dwd.stations import (
    STATIONS_BASE_URL,
    StationLog,
    nearest_dwd_observation,
    read_reports,
    stations_file,
    write_stations,
)
from openweer.forecast.observations import StationObservation

AT = datetime(2026, 12, 31, 11, 50, tzinfo=UTC)
_HEIGHT = "heightOfSensorAboveLocalGroundOrDeckOfMarinePlatform"
_RAIN = "totalPrecipitationOrTotalWaterEquivalent"


def feature(
    at: datetime = AT,
    *,
    number: int | None = 865,
    name: str = "Muenchen-Stadt",
    place: tuple[float, float, float] = (11.54289, 48.1632, 515.4),
    heading: str = "ISGD09 EDZW 311150",
    temperature_k: float | None = 279.15,
    rain: float | None = 0.3,
    weather: str | None = "RAIN, NOT FREEZING, SLIGHT",
    clouds: float | None = 88,
) -> dict[str, Any]:
    """One station as DWD writes it, shortened to what matters and what could confuse."""
    items: list[tuple[str, Any]] = [
        ("blockNumber", 10 if number is not None else None),
        ("stationNumber", number),
        ("stationOrSiteName", f"{name:<20}"),
        ("year", at.year),
        ("month", at.month),
        ("day", at.day),
        ("hour", at.hour),
        ("minute", at.minute),
        (_HEIGHT, 0.05),
        ("airTemperature", 270.0),
        (_HEIGHT, 2.0),
        ("airTemperature", temperature_k),
        ("relativeHumidity", 81.6),
        (_HEIGHT, 1.5),
        ("timePeriod", -60),
        (_RAIN, 9.9),
        ("timePeriod", -10),
        (_RAIN, rain),
        ("timePeriod", -1),
        (_RAIN, 5.0),
        ("pressureReducedToMeanSeaLevel", 100230),
        ("MeteorologicalOpticalRange", 69878),
        ("presentWeather", None),
        ("presentWeather", "FOG"),
        ("presentWeather", weather),
        ("windSpeed", 4.1),
        ("windDirection", 220),
        ("maximumWindGustSpeed", 9.1),
        ("cloudCoverTotal", clouds),
    ]
    properties: dict[str, Any] = {"abbreviated_heading": heading}
    for i, (shortname, value) in enumerate(items):
        properties[f"data_{i:03d}"] = {"shortname": shortname, "value": value}
    return {"geometry": {"type": "Point", "coordinates": list(place)}, "properties": properties}


def packed(*features: dict[str, Any]) -> bytes:
    return gzip.compress(json.dumps({"features": features}).encode())


def test_reads_a_report() -> None:
    [report] = read_reports(packed(feature()))
    assert (report.station_id, report.station_name) == ("10865", "München-Stadt")
    assert report.observed_at == AT
    assert report.temperature_c == 6.0  # not the thermometer just above the ground
    assert report.rain_10min_mm == 0.3  # not the hour, not the minutes
    assert report.pressure_hpa == 1002.3
    assert report.cloud_cover_octas == 7.0
    assert report.weather_code == 61  # the last minute, not the fog before it
    assert (report.wind_speed_mps, report.wind_direction_deg) == (4.1, 220)
    assert (report.humidity_pct, report.visibility_m) == (81.6, 69878)


@pytest.mark.parametrize(
    "text, code",
    [
        ("NO SIGNIFICANT WEATHER OBSERVED", None),
        (None, 45),
        ("DRIZZLE AND RAIN, SLIGHT", 61),
        ("DRIZZLE, FREEZING, SLIGHT", 51),
        ("RAIN (OR DRIZZLE) AND SNOW, SLIGHT", 71),
        ("PRECIPITATION, HEAVY", 61),
        ("THUNDERSTORM, SLIGHT OR MODERATE, WITH RAIN SHOWERS", 95),
        ("MIST", 10),
    ],
)
def test_the_weather_in_words(text: str | None, code: int | None) -> None:
    [report] = read_reports(packed(feature(weather=text)))
    assert report.weather_code == code


def test_skips_road_stations_and_hourly_reports() -> None:
    road = feature(heading="ISGD33 AMDS 311150", number=None)
    hourly = feature(heading="ISXD01 EDZW 311200")
    assert read_reports(packed(road, hourly)) == []


def test_too_little_rain_to_measure_is_dry_and_a_hidden_sky_is_clouded() -> None:
    [report] = read_reports(packed(feature(rain=-0.1, clouds=113)))
    assert report.rain_10min_mm == 0.0
    assert report.cloud_cover_octas == 8.0


def _day(log: StationLog, count: int) -> StationObservation:
    moments = [AT - timedelta(minutes=10 * i) for i in range(count)]
    # Newest first, as the loop reads them.
    for moment in moments:
        log.add(read_reports(packed(feature(moment, rain=0.1))))
    [observation] = log.observations()
    return observation


def test_adds_up_the_rain() -> None:
    day = _day(StationLog(), 150)
    assert (day.rainfall_1h_mm, day.rainfall_24h_mm) == (0.6, 14.4)
    assert day.observed_at == AT


def test_no_total_when_much_of_it_is_missing() -> None:
    hour = _day(StationLog(), 6)
    assert (hour.rainfall_1h_mm, hour.rainfall_24h_mm) == (0.6, None)
    assert _day(StationLog(), 5).rainfall_1h_mm is None


def test_a_report_without_temperature_does_not_replace_one_with() -> None:
    log = StationLog()
    log.add(read_reports(packed(feature(AT - timedelta(minutes=10)), feature(temperature_k=None))))
    [observation] = log.observations()
    assert observation.temperature_c == 6.0
    assert observation.observed_at == AT - timedelta(minutes=10)


def test_the_nearest_station_is_never_a_mountain_top_or_an_old_report(tmp_path: Path) -> None:
    log = StationLog()
    top = feature(number=961, name="Zugspitze", place=(10.98, 47.42, 2956.0))
    village = feature(number=963, name="Garmisch-Partenkirch", place=(11.06, 47.48, 719.3))
    log.add(read_reports(packed(top, village, feature())))
    path = stations_file(tmp_path)
    assert write_stations(path, log.observations()) == 3

    found = nearest_dwd_observation(path, 47.42, 10.98, now=AT + timedelta(minutes=30))
    assert found is not None
    assert found.station_name == "Garmisch-Partenkirchen"
    assert found.distance_km == pytest.approx(9.0, abs=0.5)
    assert nearest_dwd_observation(path, 47.42, 10.98, now=AT + timedelta(hours=3)) is None
    assert nearest_dwd_observation(tmp_path / "none", 47.42, 10.98, now=AT) is None


# ---- the loop ----


def _name(moment: datetime, version: int = 209) -> str:
    return (
        f"Z__C_EDZW_{moment:%Y%m%d%H%M%S}_bda01%2Csynop_bufr_GER_999999_999999__MW_{version}"
        ".geojson.gz"
    )


def _listing(*names: str) -> str:
    return "\n".join(f'<a href="{n}">{n[:20]}..&gt;</a>' for n in names)


def test_lists_report_files_newest_first() -> None:
    older, newer = _name(AT), _name(AT + timedelta(minutes=5))
    others = ("../", _name(AT).replace("20261231115000", "latest"), "../../etc/passwd.geojson.gz")
    assert [n for _, n in report_files(_listing(older, *others, newer))] == [newer, older]


async def test_reads_new_files_only_and_survives_a_broken_one(tmp_path: Path) -> None:
    good, broken = _name(AT), _name(AT - timedelta(minutes=5))
    old = _name(AT - timedelta(hours=30))
    asked: list[str] = []

    def answer(request: httpx.Request) -> httpx.Response:
        url = str(request.url)
        if url == f"{STATIONS_BASE_URL}/":
            return httpx.Response(200, text=_listing(old, broken, good))
        asked.append(url.rsplit("/", 1)[1])
        return httpx.Response(200, content=packed(feature()) if url.endswith(good) else b"no")

    http = httpx.AsyncClient(transport=httpx.MockTransport(answer))
    loop = DwdStationLoop(data_dir=tmp_path, http=http, now=lambda: AT + timedelta(minutes=20))
    assert await loop.tick() == 2
    assert await loop.tick() == 0
    assert sorted(asked) == sorted([good, broken])
    found = nearest_dwd_observation(stations_file(tmp_path), 48.1, 11.5, now=AT)
    assert found is not None and found.temperature_c == 6.0
    assert [p.name for p in stations_file(tmp_path).parent.iterdir()] == ["latest.json"]


async def test_tries_a_failed_download_again(tmp_path: Path) -> None:
    answers = iter([httpx.Response(503), httpx.Response(200, content=packed(feature()))])

    def answer(request: httpx.Request) -> httpx.Response:
        if str(request.url).endswith("/geojson/"):
            return httpx.Response(200, text=_listing(_name(AT)))
        return next(answers)

    http = httpx.AsyncClient(transport=httpx.MockTransport(answer))
    loop = DwdStationLoop(data_dir=tmp_path, http=http, now=lambda: AT)
    await loop.tick()
    assert nearest_dwd_observation(stations_file(tmp_path), 48.1, 11.5, now=AT) is None
    await loop.tick()
    assert nearest_dwd_observation(stations_file(tmp_path), 48.1, 11.5, now=AT) is not None
