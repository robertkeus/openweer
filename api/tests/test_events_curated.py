"""The shipped events file, merging it with Wikidata's, and the history."""

from __future__ import annotations

from datetime import UTC, date, datetime, timedelta
from pathlib import Path
from typing import Any

import pytest

from openweer.events.curated import merge_events, read_curated
from openweer.events.history import DayMeasured, build_history, days_in, easter_sunday
from openweer.events.models import CuratedEvent, Event

TODAY = date(2026, 12, 29)


def _fields(**overrides: Any) -> dict[str, Any]:
    fields: dict[str, Any] = {
        "slug": "pinkpop",
        "name": "Pinkpop 2027",
        "kind": "festival",
        "start_date": date(2027, 6, 18),
        "end_date": date(2027, 6, 20),
        "lat": 50.89,
        "lon": 6.02,
        "updated_at": datetime(2026, 12, 29, tzinfo=UTC),
    }
    fields.update(overrides)
    return fields


def _curated(**overrides: Any) -> CuratedEvent:
    return CuratedEvent(
        **_fields(source_url="https://www.pinkpop.nl", checked_at=TODAY, **overrides)
    )


def test_shipped_file_is_valid_and_complete() -> None:
    events = read_curated()
    assert len(events) >= 20
    for event in events:
        assert event.description_nl, event.slug
        assert len(event.faq) >= 2, event.slug
        # Nothing measured a day in the United Kingdom that we may use.
        assert (event.history is None) == (event.country == "gb"), event.slug
        assert str(event.start_date.year) in event.name, event.slug


def test_shipped_events_abroad_are_in_every_language() -> None:
    abroad = [e for e in read_curated() if e.country != "nl"]
    assert {e.country for e in abroad} == {"be", "de", "gb"}
    for event in abroad:
        assert set(event.translations) == {"en", "fr", "de"}, event.slug
        for lang, text in event.translations.items():
            assert text.description != event.description_nl, (event.slug, lang)
            assert len(text.faq) == len(event.faq), (event.slug, lang)


def test_shipped_texts_are_not_copies() -> None:
    texts = [e.description_nl for e in read_curated()]
    assert len(set(texts)) == len(texts)


def test_double_slug_is_refused(tmp_path: Path) -> None:
    one = _curated().model_dump_json()
    path = tmp_path / "curated.json"
    path.write_text(f"[{one},{one}]")
    with pytest.raises(ValueError, match="more than once"):
        read_curated(path)


def test_merge_sorts_and_leaves_out_ended() -> None:
    ended = _curated(slug="oud", start_date=date(2026, 6, 1), end_date=date(2026, 6, 2))
    found = Event(**_fields(slug="tata", start_date=date(2027, 1, 15), wikidata_id="Q9"))
    merged = merge_events((_curated(), ended), [found], today=TODAY)
    assert [e.slug for e in merged] == ["tata", "pinkpop"]


def test_ours_replaces_the_same_wikidata_event() -> None:
    same_id = Event(**_fields(slug="pinkpop-2027", wikidata_id="Q1"))
    same_slug = Event(**_fields(wikidata_id="Q2"))
    merged = merge_events((_curated(wikidata_ids=["Q1"]),), [same_id, same_slug], today=TODAY)
    assert [(e.slug, e.source_url) for e in merged] == [("pinkpop", "https://www.pinkpop.nl")]


@pytest.mark.parametrize(
    ("year", "expected"),
    [(2024, date(2024, 3, 31)), (2025, date(2025, 4, 20)), (2027, date(2027, 3, 28))],
)
def test_easter_sunday(year: int, expected: date) -> None:
    assert easter_sunday(year) == expected


def test_days_move_with_easter() -> None:
    event = _curated(start_date=date(2027, 3, 28), end_date=date(2027, 3, 29), easter_offset=0)
    assert days_in(event, 2025) == [date(2025, 4, 20), date(2025, 4, 21)]


def test_history_counts_only_complete_past_years() -> None:
    first = date(2010, 1, 1)
    measured = {
        first + timedelta(days=n): DayMeasured(max_c=20.0, rain_mm=0.0)
        for n in range((TODAY - first).days)
    }
    measured[date(2026, 6, 19)] = DayMeasured(max_c=30.0, rain_mm=12.5)
    del measured[date(2024, 6, 20)]
    history = build_history(_curated(), "Maastricht", measured, today=TODAY)
    assert history is not None
    assert [y.year for y in history.years][:3] == [2026, 2025, 2023]
    assert (history.years[0].max_c, history.years[0].rain_mm) == (30.0, 12.5)
    assert history.dry_days_pct == 97


def test_no_history_without_ten_years() -> None:
    assert build_history(_curated(), "Maastricht", {}, today=TODAY) is None
