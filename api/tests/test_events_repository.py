"""EventRepository CRUD on a temporary SQLite database."""

from __future__ import annotations

from collections.abc import Iterator
from datetime import UTC, date, datetime
from pathlib import Path
from typing import Any

import pytest

from openweer.events.models import Event, FaqItem
from openweer.events.repository import EventRepository

TODAY = date(2026, 7, 6)


def _event(**overrides: Any) -> Event:
    defaults: dict[str, Any] = {
        "slug": "pinkpop-2026",
        "name": "Pinkpop 2026",
        "kind": "festival",
        "start_date": date(2026, 7, 10),
        "end_date": date(2026, 7, 12),
        "lat": 50.95,
        "lon": 5.89,
        "wikidata_id": "Q1",
        "updated_at": datetime(2026, 7, 6, tzinfo=UTC),
    }
    defaults.update(overrides)
    return Event(**defaults)


@pytest.fixture
def repo(tmp_path: Path) -> Iterator[EventRepository]:
    r = EventRepository.open(tmp_path / "events.db")
    yield r
    r.close()


async def test_upsert_and_get_by_slug(repo: EventRepository) -> None:
    assert await repo.upsert_events([_event()]) == 1
    event = await repo.get_by_slug("pinkpop-2026")
    assert event is not None
    assert event.name == "Pinkpop 2026"
    assert await repo.get_by_slug("nope") is None


async def test_upsert_refresh_keeps_description(repo: EventRepository) -> None:
    await repo.upsert_events([_event()])
    await repo.set_description("Q1", "Mooi festival.", [FaqItem(question="V?", answer="A.")])
    await repo.upsert_events([_event(name="Pinkpop 2026 (update)")])
    event = await repo.get_by_slug("pinkpop-2026")
    assert event is not None
    assert event.name == "Pinkpop 2026 (update)"
    assert event.description_nl == "Mooi festival."
    assert event.faq[0].question == "V?"


async def test_slug_conflict_across_qids_skips_row(repo: EventRepository) -> None:
    await repo.upsert_events([_event()])
    stored = await repo.upsert_events([_event(wikidata_id="Q2")])
    assert stored == 0


async def test_list_upcoming_orders_and_excludes_ended(repo: EventRepository) -> None:
    await repo.upsert_events(
        [
            _event(),
            _event(
                slug="lowlands-2026",
                wikidata_id="Q2",
                start_date=date(2026, 8, 21),
                end_date=date(2026, 8, 23),
            ),
            _event(
                slug="eurosonic-2026",
                wikidata_id="Q3",
                start_date=date(2026, 1, 14),
                end_date=date(2026, 1, 17),
            ),
        ]
    )
    upcoming = await repo.list_upcoming(today=TODAY)
    assert [e.slug for e in upcoming] == ["pinkpop-2026", "lowlands-2026"]


async def test_prune_ended_before(repo: EventRepository) -> None:
    old = _event(
        slug="old", wikidata_id="Q9", start_date=date(2025, 1, 1), end_date=date(2025, 1, 2)
    )
    await repo.upsert_events([_event(), old])
    assert await repo.prune_ended_before(date(2025, 7, 6)) == 1
    assert await repo.get_by_slug("old") is None


async def test_list_missing_description(repo: EventRepository) -> None:
    await repo.upsert_events([_event(), _event(slug="l", wikidata_id="Q2")])
    await repo.set_description("Q1", "Tekst.", [])
    missing = await repo.list_missing_description(limit=10)
    assert [e.wikidata_id for e in missing] == ["Q2"]


async def test_last_research_at_roundtrip(repo: EventRepository) -> None:
    assert await repo.last_research_at() is None
    at = datetime(2026, 7, 6, 8, 30, tzinfo=UTC)
    await repo.set_last_research_at(at)
    assert await repo.last_research_at() == at


async def test_prune_upcoming_except_keeps_listed_and_started(repo: EventRepository) -> None:
    started = _event(slug="nu", wikidata_id="Q3", start_date=TODAY, end_date=TODAY)
    await repo.upsert_events([_event(), _event(slug="weg", wikidata_id="Q2"), started])
    assert await repo.prune_upcoming_except({"Q1"}, today=TODAY) == 1
    assert await repo.get_by_slug("weg") is None
    assert await repo.get_by_slug("nu") is not None
