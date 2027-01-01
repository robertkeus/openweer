"""Look after the events we checked ourselves (src/openweer/events/curated.json).

    uv run python scripts/events.py check      is the file right, and what is due?
    uv run python scripts/events.py history    add the measurements of earlier years

Run by hand or by the weekly routine, never by the site. Where the measurements
come from, per country: ``stations.py``. There are none for the United Kingdom.
"""

from __future__ import annotations

import argparse
import sys
from datetime import UTC, date, datetime, timedelta

from stations import STATIONS, Station, fetch_measured, nearest_station

from openweer.events.curated import CURATED_PATH, EVENTS_ADAPTER, read_curated
from openweer.events.history import DayMeasured, build_history, easter_sunday
from openweer.events.models import CuratedEvent

#: Look at the source again this long after the last check, sooner close by.
_RECHECK_DAYS = 60
_RECHECK_SOON_DAYS = 13
_SOON_DAYS = 45


def write(events: list[CuratedEvent]) -> None:
    ordered = sorted(events, key=lambda e: (e.start_date, e.slug))
    text = EVENTS_ADAPTER.dump_json(ordered, indent=2, exclude_none=True).decode()
    draft = CURATED_PATH.with_suffix(".tmp")
    draft.write_text(text + "\n", encoding="utf-8")
    draft.replace(CURATED_PATH)


def add_history(today: date) -> int:
    events = read_curated()
    per_station: dict[Station, dict[date, DayMeasured]] = {}
    updated: list[CuratedEvent] = []
    for event in events:
        station = nearest_station(event.country, event.lat, event.lon)
        if station is None:
            updated.append(event.model_copy(update={"history": None}))
            continue
        if station not in per_station:
            per_station[station] = fetch_measured(station, today)
        history = build_history(
            event, station.name, per_station[station], today=today, source=station.source
        )
        if history is None:
            print(f"no complete history: {event.slug} ({station.name})")
        updated.append(event.model_copy(update={"history": history}))
    write(updated)
    print(f"{len(updated)} events, {len(per_station)} stations")
    return 0


def check(today: date) -> int:
    """Exit code 1 when something in the file is wrong; what's due is only listed."""
    events = read_curated()
    wrong: list[str] = []
    due: list[str] = []
    for e in events:
        if e.history is None and e.country in STATIONS:
            wrong.append(f"{e.slug}: no history, run the history command")
        if not e.description_nl or len(e.faq) < 2:
            wrong.append(f"{e.slug}: needs a description and at least two questions")
        if e.country != "nl" and set(e.translations) != {"en", "fr", "de"}:
            wrong.append(f"{e.slug}: an event abroad needs its text in all four languages")
        if str(e.start_date.year) not in e.name:
            wrong.append(f"{e.slug}: the name doesn't say {e.start_date.year}")
        if e.easter_offset is not None:
            moved = easter_sunday(e.start_date.year) + timedelta(days=e.easter_offset)
            if moved != e.start_date:
                wrong.append(f"{e.slug}: easter_offset gives {moved}, not {e.start_date}")
        age = (today - e.checked_at).days
        soon = 0 <= (e.start_date - today).days <= _SOON_DAYS
        if e.end_date < today:
            due.append(f"{e.slug}: is over, look for the next edition")
        elif age > (_RECHECK_SOON_DAYS if soon else _RECHECK_DAYS):
            due.append(f"{e.slug}: checked {age} days ago, open {e.source_url}")
    for line in wrong:
        print("WRONG", line)
    for line in due:
        print("DUE  ", line)
    print(f"{len(events)} events, {len(wrong)} wrong, {len(due)} due")
    return 1 if wrong else 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=("check", "history"))
    today = datetime.now(UTC).date()
    command = parser.parse_args().command
    return add_history(today) if command == "history" else check(today)


if __name__ == "__main__":
    sys.exit(main())
