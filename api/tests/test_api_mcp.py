"""POST /api/mcp — what an AI assistant gets, over the same HTTP it would use."""

from __future__ import annotations

from collections.abc import AsyncIterator
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo

import httpx
import pytest
import respx
from asgi_lifespan import LifespanManager

from openweer.api.app import create_app
from openweer.api.routes import rain, rain_places, weather
from openweer.api.routes._chat_prompt import MAJOR_CITIES
from openweer.api.routes.forecast import _reset_cache_for_tests
from openweer.api.routes.forecast_hourly import _reset_hourly_cache_for_tests
from openweer.forecast.observations import StationObservation
from openweer.settings import Settings
from tests.test_api_forecast import _mock_both as _mock_daily
from tests.test_api_forecast_hourly import _ecmwf_payload
from tests.test_api_rain import _ingest, _ingest_radar
from tests.test_tiler_harmonie_grib import _build_tar

AMSTERDAM = {"lat": 52.37, "lon": 4.89}
TOOLS = {
    "get_rain",
    "get_rain_in_cities",
    "get_current_weather",
    "get_daily_forecast",
    "get_hourly_forecast",
}


@pytest.fixture
async def client(tmp_path: Path) -> AsyncIterator[httpx.AsyncClient]:
    rain_places._cache.clear()
    _reset_cache_for_tests()
    _reset_hourly_cache_for_tests()
    settings = Settings(_env_file=None, OPENWEER_DATA_DIR=tmp_path)  # type: ignore[call-arg]
    app = create_app(settings=settings)
    async with LifespanManager(app):
        async with httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app),
            base_url="https://openweer.nl",
            headers={"Accept": "application/json, text/event-stream"},
        ) as c:
            yield c


async def _rpc(client: httpx.AsyncClient, method: str, **params: Any) -> dict[str, Any]:
    r = await client.post(
        "/api/mcp", json={"jsonrpc": "2.0", "id": 1, "method": method, "params": params}
    )
    assert r.status_code == 200, r.text
    result: dict[str, Any] = r.json()["result"]
    return result


async def _call(client: httpx.AsyncClient, tool: str, **arguments: Any) -> dict[str, Any]:
    result = await _rpc(client, "tools/call", name=tool, arguments=arguments)
    assert not result.get("isError"), result
    data: dict[str, Any] = result["structuredContent"]
    return data


async def _error(client: httpx.AsyncClient, tool: str, **arguments: Any) -> str:
    result = await _rpc(client, "tools/call", name=tool, arguments=arguments)
    assert result["isError"] is True
    text: str = result["content"][0]["text"]
    return text


async def test_initialize_needs_no_key_and_credits_the_sources(client: httpx.AsyncClient) -> None:
    result = await _rpc(
        client,
        "initialize",
        protocolVersion="2025-06-18",
        capabilities={},
        clientInfo={"name": "test", "version": "1"},
    )
    assert result["serverInfo"]["name"] == "openweer"
    assert "KNMI, for Germany also DWD (both CC BY 4.0)" in result["instructions"]
    assert "the Met Office (CC BY-SA 4.0)" in result["instructions"]


async def test_lists_read_only_tools(client: httpx.AsyncClient) -> None:
    tools = (await _rpc(client, "tools/list"))["tools"]
    assert {t["name"] for t in tools} == TOOLS
    assert all(t["annotations"]["readOnlyHint"] and t["title"] for t in tools)


async def test_only_post_is_served(client: httpx.AsyncClient) -> None:
    assert (await client.get("/api/mcp")).status_code == 405


async def test_refuses_a_large_body(client: httpx.AsyncClient) -> None:
    r = await client.post("/api/mcp", json={"x": "a" * 70_000})
    assert r.status_code == 413


async def test_rain_splits_radar_from_model_in_dutch_time(
    client: httpx.AsyncClient, tmp_path: Path
) -> None:
    _ingest_radar(tmp_path, 0, 55, pv=50)
    _ingest_radar(tmp_path, 1, 0, pv=100)
    tar = _ingest(tmp_path, "harmonie", "HARM_2024051300.tar")
    _build_tar(tar, [(2, 1.0), (3, 1.5), (4, 3.5)], work=tmp_path / "w")

    data = await _call(client, "get_rain", **AMSTERDAM)

    assert data["radar_at"] == "2024-05-13T03:00:00+02:00"
    # What fell before the radar image is left out.
    assert data["next_two_hours"][0] == {"time": "2024-05-13T03:00:00+02:00", "mm_per_h": 12.0}
    assert [s["time"][11:16] for s in data["later"]] == ["06:00"]
    assert data["later"][0]["mm_per_h"] == pytest.approx(2.0)


async def test_rain_in_cities(client: httpx.AsyncClient, tmp_path: Path) -> None:
    _ingest_radar(tmp_path, 1, 0, pv=100)
    data = await _call(client, "get_rain_in_cities")
    # KNMI's radar alone doesn't reach the cities further into Germany.
    assert [c["name"] for c in data["cities"]][:24] == [c.name for c in MAJOR_CITIES[:24]]
    assert data["cities"][0]["peak_mm_per_h"] == pytest.approx(12.0)


async def test_current_weather_in_dutch_time(
    client: httpx.AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    observation = StationObservation(
        station_id="06240",
        station_name="Schiphol",
        lat=52.3,
        lon=4.77,
        height_m=-3.0,
        distance_km=11.23,
        observed_at=datetime(2026, 12, 27, 11, 30, tzinfo=UTC),
        temperature_c=6.4,
        wind_speed_mps=5.0,
        wind_gust_mps=8.0,
        wind_direction_deg=230.0,
        humidity_pct=88.0,
        pressure_hpa=1012.0,
        rainfall_1h_mm=0.0,
        rainfall_24h_mm=1.2,
        cloud_cover_octas=7.0,
        weather_code=None,
        visibility_m=20000.0,
    )
    monkeypatch.setattr(weather, "latest_observation_path", lambda _: Path("obs.nc"))
    monkeypatch.setattr(weather, "nearest_station_observation", lambda *_: observation)
    data = await _call(client, "get_current_weather", **AMSTERDAM)
    assert data["station"]["name"] == "Schiphol"
    assert data["current"]["temperature_c"] == 6.4
    assert data["current"]["observed_at"] == "2026-12-27T12:30:00+01:00"


@respx.mock
async def test_daily_forecast(client: httpx.AsyncClient) -> None:
    _mock_daily()
    data = await _call(client, "get_daily_forecast", **AMSTERDAM)
    assert data["days"][0]["temperature_max_c"] == 18.4


@respx.mock
async def test_hourly_forecast_starts_now_and_stops_after_hours(
    client: httpx.AsyncClient,
) -> None:
    now = datetime.now(ZoneInfo("Europe/Amsterdam"))
    respx.get("https://api.open-meteo.com/v1/forecast").respond(
        json=_ecmwf_payload(start=f"{now:%Y-%m-%d}")
    )
    hours = (await _call(client, "get_hourly_forecast", **AMSTERDAM, hours=3))["hours"]
    assert len(hours) == 3
    assert timedelta(0) <= now - datetime.fromisoformat(hours[0]["time"]) < timedelta(hours=1)
    # The shared cache still holds the whole week.
    assert len((await _call(client, "get_hourly_forecast", **AMSTERDAM))["hours"]) == 24


async def test_no_data_yet_is_explained(client: httpx.AsyncClient) -> None:
    assert "Geen waarnemingen" in await _error(client, "get_current_weather", **AMSTERDAM)


@pytest.mark.parametrize(
    ("tool", "arguments", "field"),
    [
        ("get_rain", {"lat": 43.3, "lon": 5.37}, "lat"),  # Marseille
        ("get_rain", {"lat": 52.23, "lon": 21.01}, "lon"),  # Warsaw
        ("get_hourly_forecast", {**AMSTERDAM, "hours": 0}, "hours"),
        ("get_hourly_forecast", {**AMSTERDAM, "hours": 193}, "hours"),
    ],
)
async def test_rejects_bad_arguments(
    client: httpx.AsyncClient, tool: str, arguments: dict[str, float], field: str
) -> None:
    assert field in await _error(client, tool, **arguments)


async def test_a_crash_keeps_file_paths_private(
    client: httpx.AsyncClient, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    _ingest_radar(tmp_path, 1, 0, pv=100)

    def broken(*_: object) -> None:
        raise OSError("cannot open /data/raw/secret.h5")

    monkeypatch.setattr(rain, "_answer", broken)
    assert await _error(client, "get_rain", **AMSTERDAM) == "Error executing tool get_rain"
