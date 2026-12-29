"""Events we looked up and checked ourselves.

Wikidata knows few Dutch festivals before they start, so the events people
search for most live in ``curated.json``, next to this module. It ships with the
code: a new or changed event goes live with a deploy. ``api/scripts/events.py``
checks the file and adds the measured weather of earlier years.
"""

from __future__ import annotations

from datetime import date
from functools import lru_cache
from pathlib import Path

from pydantic import TypeAdapter

from openweer.events.models import CuratedEvent, Event, PublicEvent

CURATED_PATH = Path(__file__).with_name("curated.json")

EVENTS_ADAPTER = TypeAdapter(list[CuratedEvent])


def read_curated(path: Path = CURATED_PATH) -> list[CuratedEvent]:
    """Parse the file. Raises on anything invalid or double, so tests catch it."""
    events = EVENTS_ADAPTER.validate_json(path.read_bytes())
    slugs = [e.slug for e in events]
    if len(set(slugs)) != len(slugs):
        raise ValueError("curated.json has a slug more than once")
    return events


@lru_cache(maxsize=1)
def curated_events() -> tuple[CuratedEvent, ...]:
    """The shipped events, read once per process."""
    return tuple(read_curated())


def merge_events(
    curated: tuple[CuratedEvent, ...], researched: list[Event], *, today: date
) -> list[PublicEvent]:
    """Upcoming events of both sources, soonest first; ours win when both have it."""
    slugs = {e.slug for e in curated}
    wikidata_ids = {qid for e in curated for qid in e.wikidata_ids}
    merged = [PublicEvent.of(e) for e in curated if e.end_date >= today]
    merged += [
        PublicEvent.of(e)
        for e in researched
        if e.slug not in slugs and e.wikidata_id not in wikidata_ids
    ]
    return sorted(merged, key=lambda e: (e.start_date, e.slug))
