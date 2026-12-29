"""Look after the events we checked ourselves (src/openweer/events/curated.json).

    uv run python scripts/events.py check      is the file right, and what is due?
    uv run python scripts/events.py history    add KNMI's measurements to each event

Run by hand or by the weekly routine, never by the site. It only talks to KNMI's
public daily data (https://www.knmi.nl/kennis-en-datacentrum/achtergrond/data-ophalen-vanuit-een-script).
"""

from __future__ import annotations

import argparse
import math
import sys
from datetime import UTC, date, datetime, timedelta

import httpx

from openweer.events.curated import CURATED_PATH, EVENTS_ADAPTER, read_curated
from openweer.events.history import YEARS, DayMeasured, build_history, easter_sunday
from openweer.events.models import CuratedEvent

_KNMI_URL = "https://www.daggegevens.knmi.nl/klimatologie/daggegevens"
#: Stations with temperature and rain in every one of the last ten years.
_STATIONS: dict[int, tuple[str, float, float]] = {
    235: ("De Kooy bij Den Helder", 52.928, 4.781),
    240: ("Schiphol", 52.318, 4.790),
    249: ("Berkhout", 52.644, 4.979),
    251: ("Hoorn op Terschelling", 53.391, 5.346),
    260: ("De Bilt", 52.100, 5.180),
    269: ("Lelystad", 52.458, 5.520),
    270: ("Leeuwarden", 53.224, 5.752),
    275: ("Deelen", 52.056, 5.873),
    278: ("Heino", 52.435, 6.259),
    279: ("Hoogeveen", 52.750, 6.574),
    280: ("Eelde", 53.125, 6.585),
    283: ("Hupsel", 52.069, 6.657),
    290: ("Twente", 52.274, 6.891),
    310: ("Vlissingen", 51.442, 3.596),
    319: ("Westdorpe", 51.226, 3.861),
    330: ("Hoek van Holland", 51.992, 4.122),
    344: ("Rotterdam", 51.962, 4.447),
    350: ("Gilze-Rijen", 51.566, 4.936),
    356: ("Herwijnen", 51.859, 5.146),
    370: ("Eindhoven", 51.451, 5.377),
    375: ("Volkel", 51.659, 5.707),
    377: ("Ell", 51.198, 5.763),
    380: ("Maastricht", 50.906, 5.762),
    391: ("Arcen", 51.498, 6.197),
}
#: Look at the source again this long after the last check, sooner close by.
_RECHECK_DAYS = 60
_RECHECK_SOON_DAYS = 13
_SOON_DAYS = 45


def nearest_station(lat: float, lon: float) -> int:
    def distance(station: int) -> float:
        _, s_lat, s_lon = _STATIONS[station]
        return math.hypot(s_lat - lat, (s_lon - lon) * math.cos(math.radians(lat)))

    return min(_STATIONS, key=distance)


def fetch_measured(station: int, today: date) -> dict[date, DayMeasured]:
    """Maximum temperature and rain per day; days with a gap are left out."""
    form = {
        "stns": str(station),
        "vars": "TX:RH",
        "start": f"{today.year - YEARS}0101",
        "end": f"{today - timedelta(days=1):%Y%m%d}",
    }
    reply = httpx.post(_KNMI_URL, data=form, timeout=60.0)
    reply.raise_for_status()
    measured: dict[date, DayMeasured] = {}
    for line in reply.text.splitlines():
        cells = [c.strip() for c in line.split(",")]
        if line.startswith("#") or len(cells) != 4 or not cells[2] or not cells[3]:
            continue
        day = datetime.strptime(cells[1], "%Y%m%d").replace(tzinfo=UTC).date()
        # Tenths; -1 stands for a trace of rain, less than 0.05 mm.
        rain = max(int(cells[3]), 0) / 10
        measured[day] = DayMeasured(max_c=int(cells[2]) / 10, rain_mm=rain)
    return measured


def write(events: list[CuratedEvent]) -> None:
    ordered = sorted(events, key=lambda e: (e.start_date, e.slug))
    text = EVENTS_ADAPTER.dump_json(ordered, indent=2, exclude_none=True).decode()
    draft = CURATED_PATH.with_suffix(".tmp")
    draft.write_text(text + "\n", encoding="utf-8")
    draft.replace(CURATED_PATH)


def add_history(today: date) -> int:
    events = read_curated()
    per_station: dict[int, dict[date, DayMeasured]] = {}
    updated: list[CuratedEvent] = []
    for event in events:
        station = nearest_station(event.lat, event.lon)
        if station not in per_station:
            per_station[station] = fetch_measured(station, today)
        name = _STATIONS[station][0]
        history = build_history(event, name, per_station[station], today=today)
        if history is None:
            print(f"no complete history: {event.slug} ({name})")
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
        if e.history is None:
            wrong.append(f"{e.slug}: no history, run the history command")
        if not e.description_nl or len(e.faq) < 2:
            wrong.append(f"{e.slug}: needs a description and at least two questions")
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
