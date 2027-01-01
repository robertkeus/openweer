"""Measured weather on an event's days in earlier years. Pure: no I/O.

This says what the weather was, not what it will be. Events that move with
Easter are compared on their moved days, everything else on the same dates.
"""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass
from datetime import date, timedelta

from openweer.events.models import CuratedEvent, EventHistory, HistoryYear, MeasuredBy

YEARS = 10
#: KNMI counts a day with at least 1 mm as a wet one.
WET_DAY_MM = 1.0


@dataclass(slots=True, frozen=True)
class DayMeasured:
    max_c: float
    rain_mm: float


def easter_sunday(year: int) -> date:
    """Gregorian computus (Meeus/Jones/Butcher)."""
    a, b, c = year % 19, year // 100, year % 100
    d, e = divmod(b, 4)
    g = (8 * b + 13) // 25
    h = (19 * a + b - d - g + 15) % 30
    i, k = divmod(c, 4)
    j = (32 + 2 * e + 2 * i - h - k) % 7
    m = (a + 11 * h + 22 * j) // 451
    month, day = divmod(h + j - 7 * m + 114, 31)
    return date(year, month, day + 1)


def days_in(event: CuratedEvent, year: int) -> list[date]:
    """The event's days as they would fall in another year."""
    length = (event.end_date - event.start_date).days
    if event.easter_offset is not None:
        start = easter_sunday(year) + timedelta(days=event.easter_offset)
    else:
        first = event.start_date
        # 29 February has no twin in most years; the day before is close enough.
        day = 28 if (first.month, first.day) == (2, 29) else first.day
        start = date(year, first.month, day)
    return [start + timedelta(days=n) for n in range(length + 1)]


def build_history(
    event: CuratedEvent,
    station: str,
    measured: Mapping[date, DayMeasured],
    *,
    today: date,
    source: MeasuredBy = "KNMI",
) -> EventHistory | None:
    """The last ten complete editions of the event's days, newest first."""
    years: list[HistoryYear] = []
    all_days: list[DayMeasured] = []
    for year in range(today.year, today.year - 2 * YEARS, -1):
        days = days_in(event, year)
        if days[-1] >= today or not all(d in measured for d in days):
            continue
        values = [measured[d] for d in days]
        all_days += values
        years.append(
            HistoryYear(
                year=year,
                max_c=max(v.max_c for v in values),
                rain_mm=round(sum(v.rain_mm for v in values), 1),
            )
        )
        if len(years) == YEARS:
            break
    if len(years) < YEARS:
        return None
    dry = sum(v.rain_mm < WET_DAY_MM for v in all_days)
    return EventHistory(
        station=station,
        source=source,
        basis="date" if event.easter_offset is None else "easter",
        avg_max_c=round(sum(v.max_c for v in all_days) / len(all_days), 1),
        dry_days_pct=round(100 * dry / len(all_days)),
        years=years,
    )
