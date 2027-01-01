"""GET /api/rain/places — every known city in one response."""

from __future__ import annotations

import re
from collections.abc import AsyncIterator
from datetime import UTC, datetime
from pathlib import Path
from types import SimpleNamespace

import httpx
import pytest
from asgi_lifespan import LifespanManager

from openweer.api.app import create_app
from openweer.api.routes import rain_places
from openweer.api.routes._chat_prompt import MAJOR_CITIES
from openweer.forecast.rain_2h import sample_rain_nowcasts
from openweer.ingest.storage import IngestStorage, ManifestEntry
from openweer.knmi.datasets import get_dataset
from openweer.settings import Settings
from tests.test_rain_2h_multi import _make_radar


@pytest.fixture
async def client(tmp_path: Path) -> AsyncIterator[httpx.AsyncClient]:
    rain_places._cache.clear()
    settings = Settings(_env_file=None, OPENWEER_DATA_DIR=tmp_path)  # type: ignore[call-arg]
    app = create_app(settings=settings)
    async with LifespanManager(app):
        async with httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app), base_url="http://test"
        ) as c:
            yield c


def _ingest_radar(tmp_path: Path, *, pv: int = 0) -> None:
    storage = IngestStorage(tmp_path)
    radar = get_dataset("radar_forecast")
    path = storage.raw_path(radar, "rad.h5")
    path.parent.mkdir(parents=True, exist_ok=True)
    _make_radar(path, pv=pv)
    storage.write_manifest(
        radar,
        ManifestEntry(
            dataset_name=radar.name,
            dataset_version=radar.version,
            filename=path.name,
            bytes_written=1,
            ingested_at=datetime.now(UTC),
        ),
    )


async def test_503_without_radar(client: httpx.AsyncClient) -> None:
    assert (await client.get("/api/rain/places")).status_code == 503


async def test_returns_every_city_and_parses_the_file_once(
    client: httpx.AsyncClient, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    _ingest_radar(tmp_path)
    calls: list[Path] = []

    def counting(path: Path, points: list[tuple[float, float]]) -> object:
        calls.append(path)
        return sample_rain_nowcasts(path, points)

    monkeypatch.setattr(rain_places, "sample_rain_nowcasts", counting)
    first = await client.get("/api/rain/places")
    second = await client.get("/api/rain/places")

    assert first.status_code == 200
    assert first.json() == second.json()
    assert len(calls) == 1
    body = first.json()
    assert [p["name"] for p in body["places"]] == [c.name for c in MAJOR_CITIES]
    assert body["places"][0]["temperature_c"] is None
    assert [s["minutes_ahead"] for s in body["places"][0]["samples"]] == [0, 5, 10]


async def test_leaves_out_cities_without_radar_data(
    client: httpx.AsyncClient, tmp_path: Path
) -> None:
    _ingest_radar(tmp_path, pv=65534)
    r = await client.get("/api/rain/places")
    assert r.status_code == 200
    assert r.json()["places"] == []


@pytest.mark.parametrize(("distance_km", "expected"), [(60.0, 6.4), (90.0, None)])
def test_leaves_out_the_temperature_of_a_station_too_far_away(
    monkeypatch: pytest.MonkeyPatch, distance_km: float, expected: float | None
) -> None:
    """KNMI has no stations in Belgium, so the nearest can be a long way off."""
    station = SimpleNamespace(temperature_c=6.4, distance_km=distance_km)
    monkeypatch.setattr(rain_places, "nearest_station_observation", lambda *_: station)
    assert rain_places._temperature(Path("obs.nc"), 50.47, 4.87) == expected


def test_knows_the_same_cities_as_the_website() -> None:
    source = Path(__file__).parents[2] / "web/app/lib/locations.ts"
    web = re.findall(r'name: "([^"]+)",\s+lat: ([\d.]+),\s+lon: ([\d.]+)', source.read_text())
    assert sorted((n, float(a), float(o)) for n, a, o in web) == sorted(
        (c.name, c.lat, c.lon) for c in MAJOR_CITIES
    )
