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
from openweer.dwd.radar import rv_folder
from openweer.forecast.rain_2h import sample_rain_nowcasts
from openweer.ingest.storage import IngestStorage, ManifestEntry
from openweer.knmi.datasets import get_dataset
from openweer.settings import Settings
from tests.dwd.rv import write_rv
from tests.metoffice.files import write_radar
from tests.test_rain_2h_multi import _make_radar

ANALYSIS_AT = datetime(2026, 5, 3, 6, 30, tzinfo=UTC)  # what _make_radar writes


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
    write_rv(rv_folder(tmp_path), ANALYSIS_AT)
    write_radar(tmp_path, ANALYSIS_AT, 0.0)
    calls: list[Path] = []

    def counting(path: Path, points: list[tuple[float, float]], *, data_dir: Path) -> object:
        calls.append(path)
        return sample_rain_nowcasts(path, points, data_dir=data_dir)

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


def _station(temperature_c: float, distance_km: float) -> SimpleNamespace:
    return SimpleNamespace(temperature_c=temperature_c, distance_km=distance_km)


@pytest.mark.parametrize(
    ("stations", "expected"),
    [
        ({"knmi": _station(6.4, 60.0)}, 6.4),
        # KNMI has no stations in Belgium, so the nearest can be a long way off.
        ({"knmi": _station(6.4, 90.0)}, None),
        ({"knmi": _station(6.4, 300.0), "dwd": _station(3.1, 5.0)}, 3.1),
        ({}, None),
    ],
)
def test_takes_the_temperature_of_the_nearest_station_that_is_close_enough(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
    stations: dict[str, SimpleNamespace],
    expected: float | None,
) -> None:
    monkeypatch.setattr(rain_places, "nearest_stations", lambda *_: stations)
    assert rain_places._temperature(tmp_path, 52.52, 13.4) == expected


async def test_german_cities_get_the_german_radar(
    client: httpx.AsyncClient, tmp_path: Path
) -> None:
    """KNMI's radar stops far before Berlin; a new German file has to show up as well."""
    _ingest_radar(tmp_path)
    before = (await client.get("/api/rain/places")).json()["places"]
    assert "Berlijn" not in {p["name"] for p in before}

    write_rv(rv_folder(tmp_path), ANALYSIS_AT, raw=101)
    after = {p["name"]: p for p in (await client.get("/api/rain/places")).json()["places"]}
    assert after["Berlijn"]["samples"][0]["mm_per_h"] == pytest.approx(1.2, rel=1e-3)
    assert after["Amsterdam"]["samples"][0]["mm_per_h"] == 0.0


async def test_british_cities_get_the_british_radar(
    client: httpx.AsyncClient, tmp_path: Path
) -> None:
    """Only the Met Office sees them, and its new file has to show up as well."""
    _ingest_radar(tmp_path)
    before = (await client.get("/api/rain/places")).json()["places"]
    assert "Londen" not in {p["name"] for p in before}

    write_radar(tmp_path, ANALYSIS_AT, 2.4)
    after = {p["name"]: p for p in (await client.get("/api/rain/places")).json()["places"]}
    assert after["Londen"]["samples"][0]["mm_per_h"] == pytest.approx(2.4, rel=1e-3)
    assert "Aberdeen" in after
    assert after["Amsterdam"]["samples"][0]["mm_per_h"] == 0.0


def test_knows_the_same_cities_as_the_website() -> None:
    source = Path(__file__).parents[2] / "web/app/lib/locations.ts"
    web = re.findall(r'name: "([^"]+)",\s+lat: ([\d.]+),\s+lon: (-?[\d.]+)', source.read_text())
    assert sorted((n, float(a), float(o)) for n, a, o in web) == sorted(
        (c.name, c.lat, c.lon) for c in MAJOR_CITIES
    )
