"""GET /api/events — list, detail, and slug validation."""

from __future__ import annotations

from collections.abc import AsyncIterator
from datetime import UTC, date, datetime, timedelta
from pathlib import Path

import httpx
import pytest
from asgi_lifespan import LifespanManager
from fastapi import FastAPI

from openweer.api.app import create_app
from openweer.api.dependencies import AppState
from openweer.events.curated import curated_events
from openweer.events.models import CuratedEvent, Event
from openweer.settings import Settings


@pytest.fixture
async def app(tmp_path: Path) -> AsyncIterator[FastAPI]:
    settings = Settings(_env_file=None, OPENWEER_DATA_DIR=tmp_path)  # type: ignore[call-arg]
    app = create_app(settings=settings)
    app.dependency_overrides[curated_events] = lambda: ()
    async with LifespanManager(app):
        yield app


@pytest.fixture
async def client(app: FastAPI) -> AsyncIterator[httpx.AsyncClient]:
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://test"
    ) as c:
        yield c


def _upcoming_event() -> Event:
    start = datetime.now(UTC).date() + timedelta(days=30)
    return Event(
        slug="pinkpop-2026",
        name="Pinkpop 2026",
        kind="festival",
        start_date=start,
        end_date=start + timedelta(days=2),
        lat=50.95,
        lon=5.89,
        venue_name="Megaland",
        municipality="Landgraaf",
        website="https://www.pinkpop.nl",
        wikidata_id="Q1",
        updated_at=datetime.now(UTC),
    )


async def _seed(app: FastAPI, *events: Event) -> None:
    state: AppState = app.state.openweer
    await state.events.upsert_events(list(events))


async def test_list_events(app: FastAPI, client: httpx.AsyncClient) -> None:
    await _seed(app, _upcoming_event())
    r = await client.get("/api/events")
    assert r.status_code == 200
    events = r.json()["events"]
    assert len(events) == 1
    assert events[0]["slug"] == "pinkpop-2026"
    assert events[0]["venue_name"] == "Megaland"


async def test_list_events_empty(client: httpx.AsyncClient) -> None:
    r = await client.get("/api/events")
    assert r.status_code == 200
    assert r.json() == {"events": []}


async def test_get_event_detail(app: FastAPI, client: httpx.AsyncClient) -> None:
    await _seed(app, _upcoming_event())
    r = await client.get("/api/events/pinkpop-2026")
    assert r.status_code == 200
    body = r.json()
    assert body["name"] == "Pinkpop 2026"
    assert body["lat"] == 50.95


async def test_get_event_404(client: httpx.AsyncClient) -> None:
    r = await client.get("/api/events/bestaat-niet")
    assert r.status_code == 404
    assert "Evenement onbekend" in r.text


async def test_get_event_rejects_invalid_slug(client: httpx.AsyncClient) -> None:
    r = await client.get("/api/events/Pinkpop%202026")
    assert r.status_code == 422


async def test_excludes_ended_events(app: FastAPI, client: httpx.AsyncClient) -> None:
    past = _upcoming_event().model_copy(
        update={"start_date": date(2025, 6, 1), "end_date": date(2025, 6, 3)}
    )
    await _seed(app, past)
    r = await client.get("/api/events")
    assert r.json() == {"events": []}


async def test_curated_event_in_list_and_detail(
    app: FastAPI, client: httpx.AsyncClient
) -> None:
    fields = _upcoming_event().model_dump(exclude={"wikidata_id"})
    ours = CuratedEvent(
        **{**fields, "slug": "pinkpop"},
        source_url="https://www.pinkpop.nl",
        checked_at=datetime.now(UTC).date(),
    )
    app.dependency_overrides[curated_events] = lambda: (ours,)
    await _seed(app, _upcoming_event())
    listed = (await client.get("/api/events")).json()["events"]
    assert [e["slug"] for e in listed] == ["pinkpop", "pinkpop-2026"]
    detail = (await client.get("/api/events/pinkpop")).json()
    assert detail["source_url"] == "https://www.pinkpop.nl"
    assert detail["wikidata_id"] is None
