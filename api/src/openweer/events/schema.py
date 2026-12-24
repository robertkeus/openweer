"""SQLite schema for the events store.

Same conventions as devices/schema.py: stdlib sqlite3, WAL for concurrent
readers (the API process) alongside the research loop's writes.
"""

from __future__ import annotations

import sqlite3

SCHEMA_VERSION = 1

_DDL = (
    """
    CREATE TABLE IF NOT EXISTS schema_version (
        version INTEGER PRIMARY KEY
    );
    """,
    """
    CREATE TABLE IF NOT EXISTS events (
        wikidata_id    TEXT PRIMARY KEY,
        slug           TEXT NOT NULL UNIQUE,
        name           TEXT NOT NULL,
        kind           TEXT NOT NULL,
        start_date     TEXT NOT NULL,
        end_date       TEXT NOT NULL,
        lat            REAL NOT NULL,
        lon            REAL NOT NULL,
        venue_name     TEXT,
        municipality   TEXT,
        website        TEXT,
        description_nl TEXT,
        faq_json       TEXT NOT NULL DEFAULT '[]',
        updated_at     TEXT NOT NULL
    );
    """,
    """
    CREATE INDEX IF NOT EXISTS events_start_idx ON events(start_date);
    """,
    """
    CREATE TABLE IF NOT EXISTS events_meta (
        key   TEXT PRIMARY KEY,
        value TEXT NOT NULL
    );
    """,
)


def apply_migrations(conn: sqlite3.Connection) -> None:
    """Create tables on first run; no-op afterwards."""
    conn.execute("PRAGMA foreign_keys = ON")
    for statement in _DDL:
        conn.execute(statement)
    cur = conn.execute("SELECT version FROM schema_version LIMIT 1")
    if cur.fetchone() is None:
        conn.execute("INSERT INTO schema_version(version) VALUES (?)", (SCHEMA_VERSION,))
    conn.commit()


def configure_connection(conn: sqlite3.Connection) -> None:
    """Apply per-connection PRAGMAs used by every code path."""
    conn.execute("PRAGMA journal_mode = WAL")
    conn.execute("PRAGMA foreign_keys = ON")
    conn.execute("PRAGMA synchronous = NORMAL")
    conn.row_factory = sqlite3.Row


__all__ = ["SCHEMA_VERSION", "apply_migrations", "configure_connection"]
