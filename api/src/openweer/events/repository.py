"""SQLite-backed event repository.

Same locking model as devices/repository.py: one asyncio.Lock serialises
writes per-process; WAL covers the API process reading while the research
loop (ingest service) writes.
"""

from __future__ import annotations

import asyncio
import json
import sqlite3
from collections.abc import Iterable, Iterator
from contextlib import contextmanager
from datetime import UTC, date, datetime
from pathlib import Path
from typing import Self

from openweer._logging import get_logger
from openweer.events.models import Event, FaqItem
from openweer.events.schema import apply_migrations, configure_connection

log = get_logger(__name__)

_LAST_RESEARCH_KEY = "last_research_at"


class EventRepository:
    """CRUD for the researched-events store."""

    def __init__(self, db_path: Path) -> None:
        self._db_path = db_path
        self._db_path.parent.mkdir(parents=True, exist_ok=True)
        self._lock = asyncio.Lock()
        self._conn = sqlite3.connect(db_path, check_same_thread=False, isolation_level=None)
        configure_connection(self._conn)
        apply_migrations(self._conn)

    @classmethod
    def open(cls, db_path: Path) -> Self:
        return cls(db_path)

    def close(self) -> None:
        self._conn.close()

    @contextmanager
    def _tx(self) -> Iterator[sqlite3.Connection]:
        try:
            self._conn.execute("BEGIN IMMEDIATE")
            yield self._conn
            self._conn.execute("COMMIT")
        except BaseException:
            self._conn.execute("ROLLBACK")
            raise

    # ---- writes (research loop) ----

    async def upsert_events(self, events: Iterable[Event]) -> int:
        """Insert or refresh events keyed by wikidata_id.

        A refresh keeps any existing description/FAQ (enrichment is separate).
        Events whose slug collides with a *different* wikidata_id are skipped
        and logged rather than failing the whole batch.
        """
        stored = 0
        async with self._lock:
            with self._tx() as conn:
                for e in events:
                    try:
                        conn.execute(
                            """
                            INSERT INTO events(wikidata_id, slug, name, kind,
                                               start_date, end_date, lat, lon,
                                               venue_name, municipality, website,
                                               updated_at)
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                            ON CONFLICT(wikidata_id) DO UPDATE SET
                                slug         = excluded.slug,
                                name         = excluded.name,
                                kind         = excluded.kind,
                                start_date   = excluded.start_date,
                                end_date     = excluded.end_date,
                                lat          = excluded.lat,
                                lon          = excluded.lon,
                                venue_name   = excluded.venue_name,
                                municipality = excluded.municipality,
                                website      = excluded.website,
                                updated_at   = excluded.updated_at
                            """,
                            (
                                e.wikidata_id,
                                e.slug,
                                e.name,
                                e.kind,
                                e.start_date.isoformat(),
                                e.end_date.isoformat(),
                                e.lat,
                                e.lon,
                                e.venue_name,
                                e.municipality,
                                e.website,
                                e.updated_at.isoformat(),
                            ),
                        )
                        stored += 1
                    except sqlite3.IntegrityError:
                        log.warning("events.upsert.slug_conflict", slug=e.slug)
        return stored

    async def set_description(
        self, wikidata_id: str, description_nl: str, faq: list[FaqItem]
    ) -> None:
        faq_json = json.dumps([f.model_dump() for f in faq], ensure_ascii=False)
        async with self._lock:
            with self._tx() as conn:
                conn.execute(
                    "UPDATE events SET description_nl = ?, faq_json = ? WHERE wikidata_id = ?",
                    (description_nl, faq_json, wikidata_id),
                )

    async def prune_ended_before(self, cutoff: date) -> int:
        """Delete events whose end_date is before `cutoff`."""
        async with self._lock:
            with self._tx() as conn:
                cur = conn.execute(
                    "DELETE FROM events WHERE end_date < ?", (cutoff.isoformat(),)
                )
                return cur.rowcount

    async def prune_upcoming_except(self, keep: set[str], *, today: date) -> int:
        """Delete events that haven't started and that Wikidata no longer lists.

        They were cancelled, or their date turned out to be wrong.
        """
        marks = ",".join("?" * len(keep))
        async with self._lock:
            with self._tx() as conn:
                query = f"DELETE FROM events WHERE start_date > ? AND wikidata_id NOT IN ({marks})"  # noqa: S608
                cur = conn.execute(query, (today.isoformat(), *sorted(keep)))
                return cur.rowcount

    # ---- reads ----

    async def get_by_slug(self, slug: str) -> Event | None:
        async with self._lock:
            row = self._conn.execute(
                "SELECT * FROM events WHERE slug = ?", (slug,)
            ).fetchone()
        return _row_to_event(row) if row is not None else None

    async def list_upcoming(self, *, today: date, limit: int = 500) -> list[Event]:
        """Events that have not ended yet, soonest first."""
        async with self._lock:
            rows = self._conn.execute(
                "SELECT * FROM events WHERE end_date >= ? ORDER BY start_date, slug LIMIT ?",
                (today.isoformat(), limit),
            ).fetchall()
        return [_row_to_event(r) for r in rows]

    async def list_missing_description(self, *, limit: int) -> list[Event]:
        async with self._lock:
            rows = self._conn.execute(
                "SELECT * FROM events WHERE description_nl IS NULL ORDER BY start_date LIMIT ?",
                (limit,),
            ).fetchall()
        return [_row_to_event(r) for r in rows]

    # ---- research bookkeeping ----

    async def last_research_at(self) -> datetime | None:
        async with self._lock:
            row = self._conn.execute(
                "SELECT value FROM events_meta WHERE key = ?", (_LAST_RESEARCH_KEY,)
            ).fetchone()
        return datetime.fromisoformat(row["value"]) if row is not None else None

    async def set_last_research_at(self, at: datetime) -> None:
        async with self._lock:
            with self._tx() as conn:
                conn.execute(
                    "INSERT INTO events_meta(key, value) VALUES (?, ?) "
                    "ON CONFLICT(key) DO UPDATE SET value = excluded.value",
                    (_LAST_RESEARCH_KEY, at.astimezone(UTC).isoformat()),
                )


def _row_to_event(row: sqlite3.Row) -> Event:
    faq = [FaqItem.model_validate(item) for item in json.loads(row["faq_json"])]
    return Event(
        slug=row["slug"],
        name=row["name"],
        kind=row["kind"],
        start_date=date.fromisoformat(row["start_date"]),
        end_date=date.fromisoformat(row["end_date"]),
        lat=row["lat"],
        lon=row["lon"],
        venue_name=row["venue_name"],
        municipality=row["municipality"],
        website=row["website"],
        description_nl=row["description_nl"],
        faq=faq,
        wikidata_id=row["wikidata_id"],
        updated_at=datetime.fromisoformat(row["updated_at"]),
    )
