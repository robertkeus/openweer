"""GET /api/health — basic shape + freshness reporting."""

from __future__ import annotations

from collections.abc import AsyncIterator
from datetime import UTC, datetime, timedelta
from pathlib import Path

import httpx
import pytest
from asgi_lifespan import LifespanManager

from openweer.api.app import create_app
from openweer.ingest.storage import IngestStorage, ManifestEntry
from openweer.knmi.datasets import DATASETS, get_dataset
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


async def test_health_ok_with_no_data(client: httpx.AsyncClient) -> None:
    r = await client.get("/api/health")
    assert r.status_code == 200
    body = r.json()
    assert body["ok"] is True
    assert body["version"]
    # Each configured dataset has an entry, all currently empty.
    keys = {ds["dataset"] for ds in body["datasets"]}
    assert keys == {"radar_forecast", "radar_observed", "obs_10min", "harmonie"}
    assert all(ds["filename"] is None for ds in body["datasets"])


async def test_health_reflects_ingested_radar_forecast(
    client: httpx.AsyncClient, tmp_path: Path
) -> None:
    storage = IngestStorage(tmp_path)
    radar = get_dataset("radar_forecast")
    storage.write_manifest(
        radar,
        ManifestEntry(
            dataset_name=radar.name,
            dataset_version=radar.version,
            filename="RAD_NL25_RAC_FM_test.h5",
            bytes_written=12345,
            ingested_at=datetime(2026, 5, 3, 6, 30, tzinfo=UTC),
        ),
    )

    r = await client.get("/api/health")
    body = r.json()
    radar_entry = next(ds for ds in body["datasets"] if ds["dataset"] == "radar_forecast")
    assert radar_entry["filename"] == "RAD_NL25_RAC_FM_test.h5"
    assert radar_entry["ingested_at"].startswith("2026-05-03T06:30")


def _ingest_all(tmp_path: Path, *, radar_age: timedelta) -> None:
    storage = IngestStorage(tmp_path)
    for ds in DATASETS.values():
        age = radar_age if ds.key == "radar_forecast" else timedelta(minutes=1)
        storage.write_manifest(
            ds,
            ManifestEntry(
                dataset_name=ds.name,
                dataset_version=ds.version,
                filename=f"{ds.key}.bin",
                bytes_written=1,
                ingested_at=datetime.now(UTC) - age,
            ),
        )


async def test_data_health_is_green_while_every_feed_runs(
    client: httpx.AsyncClient, tmp_path: Path
) -> None:
    _ingest_all(tmp_path, radar_age=timedelta(minutes=10))
    r = await client.get("/api/health/data")
    assert r.status_code == 200
    assert r.json()["data_fresh"] is True


async def test_one_stale_feed_raises_the_alarm_but_not_liveness(
    client: httpx.AsyncClient, tmp_path: Path
) -> None:
    _ingest_all(tmp_path, radar_age=timedelta(hours=1))
    alarm = await client.get("/api/health/data")
    assert alarm.status_code == 503
    assert [d["dataset"] for d in alarm.json()["datasets"] if d["stale"]] == ["radar_forecast"]

    alive = await client.get("/api/health")
    assert alive.status_code == 200
    assert alive.json()["ok"] is True
    assert alive.json()["data_fresh"] is False
