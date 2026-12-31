"""SQLite store of the Live Activities that are on a lock screen right now.

The API writes and the ingest service reads and deletes, as with devices.db.
A row holds a token and a rounded place, and lives a working day at most.
"""

from __future__ import annotations

import asyncio
import sqlite3
from collections.abc import Iterator
from contextlib import contextmanager
from dataclasses import dataclass
from datetime import UTC, datetime
from pathlib import Path
from typing import Self

# The endpoint has no login, so the work it can cause has a ceiling.
MAX_LIVE_ACTIVITIES = 5000

_DDL = """
CREATE TABLE IF NOT EXISTS live_activities (
    token       TEXT PRIMARY KEY,
    latitude    REAL NOT NULL,
    longitude   REAL NOT NULL,
    created_at  TEXT NOT NULL,
    analysis_at TEXT,
    words       TEXT
);
"""


@dataclass(frozen=True, slots=True)
class LiveActivity:
    """One activity, with the radar image and the words it was last sent."""

    token: str
    latitude: float
    longitude: float
    created_at: datetime
    analysis_at: str | None = None
    words: str | None = None


class LiveActivityRepository:
    """CRUD for running Live Activities."""

    def __init__(self, db_path: Path) -> None:
        db_path.parent.mkdir(parents=True, exist_ok=True)
        self._lock = asyncio.Lock()
        self._conn = sqlite3.connect(db_path, check_same_thread=False, isolation_level=None)
        self._conn.execute("PRAGMA journal_mode = WAL")
        self._conn.execute("PRAGMA synchronous = NORMAL")
        self._conn.row_factory = sqlite3.Row
        self._conn.execute(_DDL)

    @classmethod
    def open(cls, db_path: Path) -> Self:
        return cls(db_path)

    def close(self) -> None:
        self._conn.close()

    @contextmanager
    def _tx(self) -> Iterator[sqlite3.Connection]:
        self._conn.execute("BEGIN IMMEDIATE")
        try:
            yield self._conn
        except BaseException:
            self._conn.execute("ROLLBACK")
            raise
        self._conn.execute("COMMIT")

    async def save(
        self, *, token: str, latitude: float, longitude: float, now: datetime | None = None
    ) -> bool:
        """Add an activity or move it to another place. False when there is no room."""
        created_at = (now or datetime.now(UTC)).isoformat()
        async with self._lock:
            with self._tx() as conn:
                known = conn.execute(
                    "SELECT 1 FROM live_activities WHERE token = ?", (token,)
                ).fetchone()
                count = conn.execute("SELECT count(*) FROM live_activities").fetchone()[0]
                if known is None and count >= MAX_LIVE_ACTIVITIES:
                    return False
                # created_at stays: iOS counts the activity's eight hours from its start.
                conn.execute(
                    """
                    INSERT INTO live_activities(token, latitude, longitude, created_at)
                    VALUES (?, ?, ?, ?)
                    ON CONFLICT(token) DO UPDATE SET
                        latitude    = excluded.latitude,
                        longitude   = excluded.longitude,
                        analysis_at = NULL,
                        words       = NULL
                    """,
                    (token, latitude, longitude, created_at),
                )
        return True

    async def list_all(self) -> list[LiveActivity]:
        async with self._lock:
            rows = self._conn.execute(
                "SELECT * FROM live_activities ORDER BY created_at"
            ).fetchall()
        return [
            LiveActivity(
                token=row["token"],
                latitude=row["latitude"],
                longitude=row["longitude"],
                created_at=datetime.fromisoformat(row["created_at"]),
                analysis_at=row["analysis_at"],
                words=row["words"],
            )
            for row in rows
        ]

    async def mark_sent(self, activity: LiveActivity, *, analysis_at: str, words: str) -> None:
        """Remember what was sent, unless the activity has moved in the meantime."""
        async with self._lock:
            with self._tx() as conn:
                conn.execute(
                    """
                    UPDATE live_activities SET analysis_at = ?, words = ?
                    WHERE token = ? AND latitude = ? AND longitude = ?
                    """,
                    (analysis_at, words, activity.token, activity.latitude, activity.longitude),
                )

    async def delete(self, token: str) -> bool:
        async with self._lock:
            with self._tx() as conn:
                cur = conn.execute("DELETE FROM live_activities WHERE token = ?", (token,))
                return cur.rowcount > 0


__all__ = ["MAX_LIVE_ACTIVITIES", "LiveActivity", "LiveActivityRepository"]
