"""/api/live-activities/{token} — integration tests."""

from __future__ import annotations

from collections.abc import AsyncIterator
from pathlib import Path

import httpx
import pytest
from asgi_lifespan import LifespanManager

from openweer.api.app import create_app
from openweer.live_activity import repository
from openweer.live_activity.repository import LiveActivityRepository
from openweer.settings import Settings

URL = f"/api/live-activities/{'ab' * 80}"
PLACE = {"latitude": 52.37654, "longitude": 4.89123}


@pytest.fixture
async def client(tmp_path: Path) -> AsyncIterator[httpx.AsyncClient]:
    app = create_app(settings=Settings(_env_file=None, OPENWEER_DATA_DIR=tmp_path))  # type: ignore[call-arg]
    async with LifespanManager(app):
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://test") as c:
            yield c


async def test_follow_and_unfollow(client: httpx.AsyncClient, tmp_path: Path) -> None:
    assert (await client.put(URL, json=PLACE)).status_code == 204
    # A second connection, as the ingest service has.
    ingest = LiveActivityRepository.open(tmp_path / "live_activities.db")
    (activity,) = await ingest.list_all()
    assert (activity.latitude, activity.longitude) == (52.38, 4.89)

    assert (await client.delete(URL)).status_code == 204
    assert await ingest.list_all() == []
    ingest.close()
    assert (await client.delete(URL)).status_code == 204


@pytest.mark.parametrize(("latitude", "longitude"), [(51.23, 2.92), (49.68, 5.81)])
async def test_follows_a_place_in_belgium(
    client: httpx.AsyncClient, latitude: float, longitude: float
) -> None:
    body = {"latitude": latitude, "longitude": longitude}  # Ostend and Arlon
    assert (await client.put(URL, json=body)).status_code == 204


@pytest.mark.parametrize(
    "body",
    [
        {},
        {"latitude": 48.85, "longitude": 2.35},
        {**PLACE, "extra": 1},
        {"latitude": "north", "longitude": 4.9},
    ],
)
async def test_rejects_a_bad_place(client: httpx.AsyncClient, body: dict[str, object]) -> None:
    assert (await client.put(URL, json=body)).status_code == 422


@pytest.mark.parametrize("token", ["short", "zz" * 80, "ab" * 300])
async def test_rejects_a_bad_token(client: httpx.AsyncClient, token: str) -> None:
    assert (await client.put(f"/api/live-activities/{token}", json=PLACE)).status_code == 422


async def test_says_so_when_full(
    client: httpx.AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(repository, "MAX_LIVE_ACTIVITIES", 0)
    assert (await client.put(URL, json=PLACE)).status_code == 503
