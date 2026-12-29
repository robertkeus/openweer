"""Unit tests for the pure research pipeline (parse + validate + slugify)."""

from __future__ import annotations

from datetime import UTC, date, datetime
from typing import Any

from openweer.events.research import (
    Candidate,
    build_sparql_query,
    parse_bindings,
    slugify,
    validate,
)

TODAY = date(2026, 7, 6)
NOW = datetime(2026, 7, 6, 12, 0, tzinfo=UTC)


def _binding(
    qid: str = "Q1",
    label: str = "Pinkpop 2026",
    kind: str = "festival",
    start: str = "2026-06-19T00:00:00Z",
    **extra: dict[str, Any],
) -> dict[str, Any]:
    row: dict[str, Any] = {
        "item": {"value": f"http://www.wikidata.org/entity/{qid}"},
        "itemLabel": {"value": label},
        "kind": {"value": kind},
        "start": {"value": start},
    }
    row.update(extra)
    return row


def _payload(*rows: dict[str, Any]) -> dict[str, Any]:
    return {"results": {"bindings": list(rows)}}


def _candidate(**overrides: Any) -> Candidate:
    defaults: dict[str, Any] = {
        "wikidata_id": "Q1",
        "name": "Pinkpop 2026",
        "kind": "festival",
        "start": date(2026, 7, 10),
        "end": date(2026, 7, 12),
        "lat": 50.95,
        "lon": 5.89,
        "venue_name": "Megaland",
        "municipality": "Landgraaf",
        "website": "https://www.pinkpop.nl",
    }
    defaults.update(overrides)
    return Candidate(**defaults)


class TestParseBindings:
    def test_parses_full_row(self) -> None:
        payload = _payload(
            _binding(
                coord={"value": "Point(5.89 50.95)"},
                end={"value": "2026-06-21T00:00:00Z"},
                venueLabel={"value": "Megaland"},
                adminLabel={"value": "Landgraaf"},
                website={"value": "https://www.pinkpop.nl"},
            )
        )
        [c] = parse_bindings(payload)
        assert c.wikidata_id == "Q1"
        assert c.name == "Pinkpop 2026"
        assert c.start == date(2026, 6, 19)
        assert c.end == date(2026, 6, 21)
        assert (c.lat, c.lon) == (50.95, 5.89)  # WKT is lon-lat, we store lat-lon
        assert c.municipality == "Landgraaf"

    def test_falls_back_to_venue_coordinates(self) -> None:
        payload = _payload(_binding(venueCoord={"value": "Point(5.89 50.95)"}))
        [c] = parse_bindings(payload)
        assert (c.lat, c.lon) == (50.95, 5.89)

    def test_drops_row_without_label(self) -> None:
        # The label service echoes the QID when an item has no label at all.
        payload = _payload(_binding(label="Q1"))
        assert parse_bindings(payload) == []

    def test_malformed_row_does_not_break_the_batch(self) -> None:
        payload = _payload({"item": {"value": "garbage"}}, _binding())
        assert len(parse_bindings(payload)) == 1

    def test_empty_payload(self) -> None:
        assert parse_bindings({}) == []


class TestValidate:
    def test_accepts_valid_candidate(self) -> None:
        [event] = validate([_candidate()], today=TODAY, now=NOW)
        assert event.slug == "pinkpop-2026"
        assert event.wikidata_id == "Q1"
        assert event.end_date == date(2026, 7, 12)

    def test_rejects_missing_coordinates(self) -> None:
        assert validate([_candidate(lat=None, lon=None)], today=TODAY, now=NOW) == []

    def test_rejects_coordinates_outside_nl(self) -> None:
        assert validate([_candidate(lat=48.8, lon=2.35)], today=TODAY, now=NOW) == []

    def test_rejects_already_ended_event(self) -> None:
        past = _candidate(start=date(2026, 5, 1), end=date(2026, 5, 3))
        assert validate([past], today=TODAY, now=NOW) == []

    def test_rejects_a_whole_season(self) -> None:
        season = _candidate(start=date(2027, 1, 1), end=date(2027, 12, 31))
        assert validate([season], today=TODAY, now=NOW) == []

    def test_missing_end_defaults_to_start(self) -> None:
        [event] = validate([_candidate(end=None)], today=TODAY, now=NOW)
        assert event.end_date == event.start_date

    def test_dedupes_qid_keeping_earliest_start(self) -> None:
        rows = [
            _candidate(start=date(2026, 8, 1), end=None),
            _candidate(start=date(2026, 7, 10), end=None),
        ]
        [event] = validate(rows, today=TODAY, now=NOW)
        assert event.start_date == date(2026, 7, 10)

    def test_slug_collision_gets_year_suffix(self) -> None:
        rows = [
            _candidate(wikidata_id="Q1", name="Zomerfeest"),
            _candidate(wikidata_id="Q2", name="Zomerfeest", start=date(2026, 9, 1), end=None),
        ]
        events = validate(rows, today=TODAY, now=NOW)
        assert {e.slug for e in events} == {"zomerfeest", "zomerfeest-2026"}


class TestSlugify:
    def test_basic(self) -> None:
        assert slugify("Pinkpop 2026") == "pinkpop-2026"

    def test_strips_diacritics_and_punctuation(self) -> None:
        assert slugify("Café Fête! (Den Bosch)") == "cafe-fete-den-bosch"

    def test_non_ascii_only_name_becomes_empty(self) -> None:
        assert slugify("祭り") == ""


def test_query_asks_for_dates_exact_to_the_day() -> None:
    query = build_sparql_query(TODAY)
    assert query.count("wikibase:timePrecision 11") == 2
