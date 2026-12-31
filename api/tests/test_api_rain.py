"""GET /api/rain/{lat}/{lon} — one timeline out of three sources, and what if they are missing."""

from __future__ import annotations

import asyncio
import threading
from collections.abc import AsyncIterator
from datetime import UTC, datetime, timedelta
from pathlib import Path

import httpx
import pytest
from asgi_lifespan import LifespanManager

from openweer.api.app import create_app
from openweer.api.routes import rain
from openweer.dwd.icon import icon_folder
from openweer.dwd.radar import rv_folder
from openweer.ingest.storage import IngestStorage, ManifestEntry
from openweer.knmi.datasets import get_dataset
from openweer.settings import Settings
from tests.dwd.icon import write_run
from tests.dwd.rv import write_rv
from tests.metoffice.files import write_radar
from tests.metoffice.files import write_run as write_uk_run
from tests.test_rain_2h_multi import _make_radar
from tests.test_tiler_harmonie_grib import _build_tar


@pytest.fixture
async def client(tmp_path: Path) -> AsyncIterator[httpx.AsyncClient]:
    settings = Settings(_env_file=None, OPENWEER_DATA_DIR=tmp_path)  # type: ignore[call-arg]
    app = create_app(settings=settings)
    async with LifespanManager(app):
        async with httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app), base_url="http://test"
        ) as c:
            yield c


async def test_rain_503_when_no_radar_file_yet(client: httpx.AsyncClient) -> None:
    r = await client.get("/api/rain/52.37/4.89")
    assert r.status_code == 503
    assert "radar_forecast" in r.text.lower()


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
        (-91, 0),  # nonsense
    ],
)
async def test_rain_rejects_out_of_bbox_coordinates(
    client: httpx.AsyncClient, lat: float, lon: float
) -> None:
    r = await client.get(f"/api/rain/{lat}/{lon}")
    assert r.status_code == 422  # FastAPI validation error


async def test_rain_rejects_non_numeric_path(client: httpx.AsyncClient) -> None:
    r = await client.get("/api/rain/abc/def")
    assert r.status_code == 422


def _ingest(data_dir: Path, dataset: str, filename: str) -> Path:
    """Where the file goes, with the manifest pointing at it as the newest."""
    storage = IngestStorage(data_dir)
    spec = get_dataset(dataset)
    path = storage.raw_path(spec, filename)
    path.parent.mkdir(parents=True, exist_ok=True)
    storage.write_manifest(
        spec,
        ManifestEntry(
            dataset_name=spec.name,
            dataset_version=spec.version,
            filename=filename,
            bytes_written=1,
            ingested_at=datetime.now(UTC),
        ),
    )
    return path


def _ingest_radar(data_dir: Path, hour: int, minute: int, *, pv: int, day: int = 13) -> None:
    at = datetime(2024, 5, day, hour, minute, tzinfo=UTC)
    _make_radar(_ingest(data_dir, "radar_forecast", f"RAD_{at:%Y%m%d%H%M}.h5"), at=at, pv=pv)


async def _timeline(client: httpx.AsyncClient) -> list[tuple[int, float]]:
    r = await client.get("/api/rain/52.37/4.89")
    assert r.status_code == 200
    return [(s["minutes_ahead"], round(s["mm_per_h"], 3)) for s in r.json()["samples"]]


async def test_joins_history_nowcast_and_harmonie(
    client: httpx.AsyncClient, tmp_path: Path
) -> None:
    _ingest_radar(tmp_path, 22, 55, pv=75, day=12)  # more than two hours ago
    _ingest_radar(tmp_path, 0, 50, pv=25)
    _ingest_radar(tmp_path, 0, 55, pv=50)
    _ingest_radar(tmp_path, 1, 0, pv=100)
    tar = _ingest(tmp_path, "harmonie", "HARM_2024051300.tar")
    _build_tar(tar, [(2, 1.0), (3, 1.5), (4, 3.5)], work=tmp_path / "w")

    assert await _timeline(client) == [
        (-10, 3.0),
        (-5, 6.0),
        (0, 12.0),
        (5, 12.0),
        (10, 12.0),
        (120, 0.5),
        (180, 2.0),
    ]


async def test_picks_up_a_new_radar_file(client: httpx.AsyncClient, tmp_path: Path) -> None:
    _ingest_radar(tmp_path, 1, 0, pv=100)
    assert await _timeline(client) == [(0, 12.0), (5, 12.0), (10, 12.0)]
    _ingest_radar(tmp_path, 1, 5, pv=0)
    assert await _timeline(client) == [(-5, 12.0), (0, 0.0), (5, 0.0), (10, 0.0)]


async def test_broken_extras_leave_the_nowcast(client: httpx.AsyncClient, tmp_path: Path) -> None:
    _ingest(tmp_path, "radar_forecast", "RAD_202405130055.h5").write_bytes(b"cut off")
    _ingest(tmp_path, "harmonie", "HARM_2024051300.tar").write_bytes(b"cut off")
    _ingest_radar(tmp_path, 1, 0, pv=100)
    assert await _timeline(client) == [(0, 12.0), (5, 12.0), (10, 12.0)]


async def _place(client: httpx.AsyncClient, where: str) -> list[tuple[int, float]]:
    r = await client.get(f"/api/rain/{where}")
    assert r.status_code == 200
    return [(s["minutes_ahead"], round(s["mm_per_h"], 1)) for s in r.json()["samples"]]


async def test_german_places_use_the_german_radar(
    client: httpx.AsyncClient, tmp_path: Path
) -> None:
    at = datetime(2024, 5, 13, 1, 0, tzinfo=UTC)
    _ingest_radar(tmp_path, 1, 0, pv=100)
    write_rv(rv_folder(tmp_path), at - timedelta(minutes=10), raw=101)
    write_rv(rv_folder(tmp_path), at, raw=251)

    assert await _place(client, "52.52/13.4") == [(-10, 1.2), (0, 3.0), (5, 3.0), (10, 3.0)]
    assert await _place(client, "52.37/4.89") == [(0, 12.0), (5, 12.0), (10, 12.0)]


async def test_german_places_go_on_with_the_german_model(
    client: httpx.AsyncClient, tmp_path: Path
) -> None:
    at = datetime(2024, 5, 13, 1, 0, tzinfo=UTC)
    _ingest_radar(tmp_path, 1, 0, pv=0)
    write_rv(rv_folder(tmp_path), at)
    tar = _ingest(tmp_path, "harmonie", "HARM_2024051300.tar")
    _build_tar(tar, [(2, 1.0), (3, 1.5), (4, 3.5)], work=tmp_path / "w")
    start = datetime(2024, 5, 13, tzinfo=UTC)
    write_run(icon_folder(tmp_path), start, {3: 1.0, 4: 1.7, 5: 1.7})

    # Three hours after the start is already covered, so hour four is the first.
    assert (await _place(client, "52.52/13.4"))[3:] == [(180, 0.7), (240, 0.0)]
    assert (await _place(client, "52.37/4.89"))[3:] == [(120, 0.5), (180, 2.0)]


async def test_a_german_place_without_german_radar_is_not_dry(
    client: httpx.AsyncClient, tmp_path: Path
) -> None:
    _ingest_radar(tmp_path, 1, 0, pv=0)
    r = await client.get("/api/rain/52.52/13.4")
    assert r.status_code == 503


async def test_reads_files_before_anyone_asks(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    read = threading.Event()
    monkeypatch.setattr(rain, "_answer", lambda *_: read.set())
    _ingest_radar(tmp_path, 1, 0, pv=100)
    settings = Settings(_env_file=None, OPENWEER_DATA_DIR=tmp_path)  # type: ignore[call-arg]
    async with LifespanManager(create_app(settings=settings)):
        assert await asyncio.to_thread(read.wait, 5)


@pytest.mark.parametrize("lat, lon", [(50.85, 4.35), (49.68, 5.81), (51.09, 2.59)])
async def test_answers_for_belgium(
    client: httpx.AsyncClient, tmp_path: Path, lat: float, lon: float
) -> None:
    """Brussels, Arlon and De Panne: the middle and both far corners."""
    _ingest_radar(tmp_path, 1, 0, pv=100)
    r = await client.get(f"/api/rain/{lat}/{lon}")
    assert r.status_code == 200
    assert [s["mm_per_h"] for s in r.json()["samples"]] == pytest.approx([12.0] * 3)


async def test_503_instead_of_dry_without_radar_data(
    client: httpx.AsyncClient, tmp_path: Path
) -> None:
    _ingest_radar(tmp_path, 1, 0, pv=65534)  # KNMI's code for "no measurement"
    r = await client.get("/api/rain/52.37/4.89")
    assert r.status_code == 503
    assert "geen radargegevens" in r.text


async def test_british_places_use_the_british_radar_and_model(
    client: httpx.AsyncClient, tmp_path: Path
) -> None:
    at = datetime(2024, 5, 13, 1, 0, tzinfo=UTC)
    _ingest_radar(tmp_path, 1, 0, pv=100)
    # Without the Met Office's radar there is no answer: KNMI's is too far away.
    assert (await client.get("/api/rain/51.51/-0.13")).status_code == 503

    write_radar(tmp_path, at - timedelta(minutes=20), 1.0)
    write_radar(tmp_path, at - timedelta(minutes=5), 2.0)
    write_uk_run(tmp_path, at - timedelta(hours=4), {4: 9.0, 5: 0.5, 6: 1.5, 29: 8.0})
    assert await _place(client, "51.51/-0.13") == [
        (-20, 1.0),
        (-15, 1.0),
        (-10, 1.0),
        (-5, 2.0),
        (0, 2.0),
        (5, 2.0),
        (10, 2.0),
        (60, 0.5),
        (120, 1.5),
    ]
    assert await _place(client, "52.37/4.89") == [(0, 12.0), (5, 12.0), (10, 12.0)]
