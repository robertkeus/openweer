"""GET /api/weather/{lat}/{lon} — input validation + 503 when no data yet."""

from __future__ import annotations

from collections.abc import AsyncIterator
from dataclasses import replace
from datetime import UTC, datetime, timedelta
from pathlib import Path

import httpx
import pytest
from asgi_lifespan import LifespanManager
from fastapi import HTTPException

from openweer.api.app import create_app
from openweer.api.routes import weather
from openweer.api.routes.forecast_hourly import HourlyForecastResponse, HourlySlot
from openweer.dwd.stations import stations_file
from openweer.forecast.observations import StationObservation
from openweer.forecast.station_file import write_stations
from openweer.metoffice.stations import uk_stations_file
from openweer.settings import Settings


@pytest.fixture
async def client(tmp_path: Path) -> AsyncIterator[httpx.AsyncClient]:
    settings = Settings(_env_file=None, OPENWEER_DATA_DIR=tmp_path)  # type: ignore[call-arg]
    app = create_app(settings=settings)
    async with LifespanManager(app):
        async with httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app), base_url="http://test"
        ) as c:
            yield c


async def test_weather_503_when_no_observations_yet(
    client: httpx.AsyncClient,
) -> None:
    r = await client.get("/api/weather/52.37/4.89")
    assert r.status_code == 503
    assert "waarnemingen" in r.text.lower()


@pytest.mark.parametrize(
    "lat, lon",
    [
        (47.19, 4.89),  # too far south
        (55.11, 4.89),  # too far north
        (52.37, -8.71),  # too far west
        (61.0, -1.0),  # too far north for the UK
        (48.85, 2.35),  # Paris: between both areas
        (59.91, 10.75),  # Oslo: between both areas
        (52.37, 15.11),  # too far east
    ],
)
async def test_weather_rejects_out_of_bbox(
    client: httpx.AsyncClient, lat: float, lon: float
) -> None:
    r = await client.get(f"/api/weather/{lat}/{lon}")
    assert r.status_code == 422


def _observation(distance_km: float) -> StationObservation:
    return StationObservation(
        station_id="06380",
        station_name="Maastricht Airport",
        lat=50.91,
        lon=5.76,
        height_m=114.0,
        distance_km=distance_km,
        observed_at=datetime(2026, 12, 31, 9, 30, tzinfo=UTC),
        temperature_c=4.0,
        wind_speed_mps=5.0,
        wind_gust_mps=None,
        wind_direction_deg=230.0,
        humidity_pct=88.0,
        pressure_hpa=1012.0,
        rainfall_1h_mm=0.0,
        rainfall_24h_mm=1.2,
        cloud_cover_octas=7.0,
        visibility_m=20000.0,
        weather_code=None,
    )


@pytest.mark.parametrize("distance_km, status", [(54.0, 200), (136.0, 404)])
async def test_only_uses_a_station_nearby(
    client: httpx.AsyncClient, monkeypatch: pytest.MonkeyPatch, distance_km: float, status: int
) -> None:
    """Brussels is 54 km from a KNMI station, Arlon 136 km."""
    monkeypatch.setattr(weather, "latest_observation_path", lambda _: Path("obs.nc"))
    monkeypatch.setattr(
        weather, "nearest_station_observation", lambda *_: _observation(distance_km)
    )
    assert (await client.get("/api/weather/50.85/4.35")).status_code == status


def _write_munich(data_dir: Path, *, age: timedelta = timedelta(minutes=20)) -> None:
    munich = replace(
        _observation(0.0),
        station_id="10865",
        station_name="München-Stadt",
        lat=48.16,
        lon=11.54,
        observed_at=datetime.now(UTC) - age,
        weather_code=61,
    )
    write_stations(stations_file(data_dir), [munich])


async def test_german_places_get_a_german_station(
    client: httpx.AsyncClient, tmp_path: Path
) -> None:
    _write_munich(tmp_path)
    r = await client.get("/api/weather/48.14/11.58")
    assert r.status_code == 200
    station, current = r.json()["station"], r.json()["current"]
    assert (station["name"], station["network"]) == ("München-Stadt", "dwd")
    assert station["distance_km"] == pytest.approx(3.7, abs=0.2)
    assert (current["condition"], current["wind_speed_bft"]) == ("rain", 3)
    assert current["rainfall_24h_mm"] == 1.2


async def test_the_nearest_of_both_networks_counts(
    client: httpx.AsyncClient, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    _write_munich(tmp_path)
    monkeypatch.setattr(weather, "latest_observation_path", lambda _: Path("obs.nc"))
    monkeypatch.setattr(weather, "nearest_station_observation", lambda *_: _observation(12.0))
    near_munich = (await client.get("/api/weather/48.14/11.58")).json()
    assert near_munich["station"]["network"] == "dwd"
    maastricht = (await client.get("/api/weather/50.85/5.69")).json()
    assert maastricht["station"]["network"] == "knmi"


async def test_old_german_measurements_do_not_count(
    client: httpx.AsyncClient, tmp_path: Path
) -> None:
    _write_munich(tmp_path, age=timedelta(hours=3))
    assert (await client.get("/api/weather/48.14/11.58")).status_code == 503


def _write_london(data_dir: Path) -> None:
    london = replace(
        _observation(0.0),
        station_name="London, St James's Park",
        lat=51.5,
        lon=-0.13,
        observed_at=datetime.now(UTC) - timedelta(minutes=30),
        rainfall_1h_mm=None,
        cloud_cover_octas=None,
    )
    write_stations(uk_stations_file(data_dir), [london])


def _forecast_clouds(monkeypatch: pytest.MonkeyPatch, percent: int | None) -> None:
    async def hourly(lat: float, lon: float) -> HourlyForecastResponse:
        if percent is None:
            raise HTTPException(status_code=503)
        this_hour = datetime.now(UTC).replace(minute=0, second=0, microsecond=0)
        empty = dict.fromkeys(HourlySlot.model_fields)
        hours = [
            HourlySlot.model_validate(
                {**empty, "time": this_hour + timedelta(hours=ahead), "cloud_cover_pct": clouds}
            )
            for ahead, clouds in ((-1, 0), (0, percent), (1, 0))
        ]
        return HourlyForecastResponse(lat=lat, lon=lon, hours=hours)

    monkeypatch.setattr(weather, "forecast_hourly", hourly)


async def test_british_places_get_a_british_station(
    client: httpx.AsyncClient, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    _write_london(tmp_path)
    _forecast_clouds(monkeypatch, 90)
    station = (await client.get("/api/weather/51.51/-0.13")).json()["station"]
    assert (station["name"], station["network"]) == ("London, St James's Park", "metoffice")
    assert (await client.get("/api/weather/55.95/-3.19")).status_code == 404


@pytest.mark.parametrize(
    "percent, condition, label",
    [(90, "cloudy", "Bewolkt"), (5, "clear", "Helder"), (None, "unknown", "Onbekend")],
)
async def test_the_forecast_fills_in_a_sky_the_station_does_not_report(
    client: httpx.AsyncClient,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    percent: int | None,
    condition: str,
    label: str,
) -> None:
    _write_london(tmp_path)
    _forecast_clouds(monkeypatch, percent)
    r = await client.get("/api/weather/51.51/-0.13")
    assert r.status_code == 200
    current = r.json()["current"]
    assert (current["condition"], current["condition_label"]) == (condition, label)
    assert current["cloud_cover_octas"] is None  # what was measured stays as it is
