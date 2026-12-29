"""Pure research pipeline: Wikidata SPARQL results -> validated Events.

No I/O in this module — the worker fetches, this parses and validates, so
every rule here is unit-testable against fixture JSON.
"""

from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass
from datetime import UTC, date, datetime, timedelta
from typing import Any

from pydantic import ValidationError

from openweer._logging import get_logger
from openweer.api._bbox import NL_LAT_MAX, NL_LAT_MIN, NL_LON_MAX, NL_LON_MIN
from openweer.events.models import Event, EventKind

log = get_logger(__name__)

#: How far ahead we look for editions; 18 months also catches next year's
#: festivals as soon as their dates land on Wikidata.
RESEARCH_WINDOW_DAYS = 548

#: A longer "event" is a season or a cycling team that Wikidata files under sport.
_MAX_DURATION_DAYS = 90

# Wikidata classes we accept, mapped to our EventKind. Deliberately narrow
# (P31/P279* over broad classes like "event" times out on WDQS).
_CLASS_KINDS: tuple[tuple[str, EventKind], ...] = (
    ("Q868557", "festival"),  # music festival
    ("Q132241", "festival"),  # festival
    ("Q16510064", "sport"),  # sporting event
    ("Q18608583", "sport"),  # recurring sporting event
)


def build_sparql_query(today: date) -> str:
    """SPARQL for NL event editions starting inside the research window.

    Written in the order it must run: dates and country first, then the class
    tree. The optimizer's own order takes about 56 s of WDQS' 60 s limit.

    Only dates that are exact to the day (precision 11) count: Wikidata stores
    "2028" as 2028-01-01, and that is not when the event is.
    """
    values = " ".join(f'(wd:{qid} "{kind}")' for qid, kind in _CLASS_KINDS)
    start = today.isoformat()
    end = (today + timedelta(days=RESEARCH_WINDOW_DAYS)).isoformat()
    in_window = (
        f'FILTER(?start >= "{start}T00:00:00Z"^^xsd:dateTime && '
        f'?start < "{end}T00:00:00Z"^^xsd:dateTime)'
    )
    return f"""
SELECT DISTINCT ?item ?itemLabel ?kind ?start ?end ?coord ?venueCoord
                ?venueLabel ?adminLabel ?website WHERE {{
  hint:Query hint:optimizer "None" .
  {{ ?item wdt:P580 ?start . {in_window} {_exact_day("P580")} }}
  UNION
  {{ ?item wdt:P585 ?start . {in_window} {_exact_day("P585")} }}
  {{ ?item wdt:P17 wd:Q55 . }} UNION {{ ?item wdt:P276/wdt:P17 wd:Q55 . }}
  ?item wdt:P31/wdt:P279* ?class .
  VALUES (?class ?kind) {{ {values} }}
  OPTIONAL {{ ?item wdt:P582 ?end . }}
  OPTIONAL {{ ?item wdt:P625 ?coord . }}
  OPTIONAL {{ ?item wdt:P276 ?venue .
              OPTIONAL {{ ?venue wdt:P625 ?venueCoord . }} }}
  OPTIONAL {{ ?item wdt:P856 ?website . }}
  OPTIONAL {{ ?item wdt:P131 ?admin . }}
  SERVICE wikibase:label {{
    bd:serviceParam wikibase:language "nl,en" .
    ?item rdfs:label ?itemLabel .
    ?venue rdfs:label ?venueLabel .
    ?admin rdfs:label ?adminLabel .
  }}
}}
LIMIT 1000
"""


def _exact_day(prop: str) -> str:
    return (
        f"?item p:{prop}/psv:{prop} "
        "[ wikibase:timeValue ?start ; wikibase:timePrecision 11 ] ."
    )


@dataclass(slots=True, frozen=True)
class Candidate:
    """One parsed SPARQL row, before validation."""

    wikidata_id: str
    name: str
    kind: EventKind
    start: date
    end: date | None
    lat: float | None
    lon: float | None
    venue_name: str | None
    municipality: str | None
    website: str | None


def parse_bindings(payload: dict[str, Any]) -> list[Candidate]:
    """SPARQL JSON results -> Candidates. Malformed rows are dropped, not fatal."""
    candidates: list[Candidate] = []
    for row in payload.get("results", {}).get("bindings", []):
        try:
            candidate = _parse_row(row)
        except (KeyError, ValueError, TypeError):
            log.warning("events.research.bad_row")
            continue
        if candidate is not None:
            candidates.append(candidate)
    return candidates


def _parse_row(row: dict[str, Any]) -> Candidate | None:
    item_uri: str = row["item"]["value"]
    qid = item_uri.rsplit("/", 1)[-1]
    if not re.fullmatch(r"Q\d+", qid):
        return None
    name = row["itemLabel"]["value"].strip()
    if not name or name == qid:  # label service echoes the QID when no label exists
        return None
    coord = _point(row.get("coord")) or _point(row.get("venueCoord"))
    return Candidate(
        wikidata_id=qid,
        name=name,
        kind=row["kind"]["value"],  # Any from JSON; Event validates the literal
        start=_wd_date(row["start"]["value"]),
        end=_wd_date(row["end"]["value"]) if "end" in row else None,
        lat=coord[0] if coord else None,
        lon=coord[1] if coord else None,
        venue_name=_opt(row, "venueLabel"),
        municipality=_opt(row, "adminLabel"),
        website=_opt(row, "website"),
    )


def _opt(row: dict[str, Any], key: str) -> str | None:
    value = row.get(key, {}).get("value", "").strip()
    return value or None


def _wd_date(value: str) -> date:
    """Wikidata dateTime literal ('2026-06-19T00:00:00Z') -> date."""
    return datetime.fromisoformat(value.replace("Z", "+00:00")).date()


_POINT_RE = re.compile(r"^Point\(([-0-9.]+) ([-0-9.]+)\)$")


def _point(binding: dict[str, Any] | None) -> tuple[float, float] | None:
    """WKT 'Point(lon lat)' -> (lat, lon)."""
    if binding is None:
        return None
    m = _POINT_RE.match(binding.get("value", ""))
    if m is None:
        return None
    return float(m.group(2)), float(m.group(1))


def validate(
    candidates: list[Candidate], *, today: date, now: datetime | None = None
) -> list[Event]:
    """Apply publication rules; dedupe by QID and slug; return storable Events.

    Rules: coordinates present and inside the NL bbox, event not ended, not a
    whole season, multi-row QIDs collapse to the earliest upcoming start.
    """
    now = now or datetime.now(UTC)
    by_qid: dict[str, Candidate] = {}
    for c in candidates:
        prev = by_qid.get(c.wikidata_id)
        if prev is None or c.start < prev.start:
            by_qid[c.wikidata_id] = c

    events: list[Event] = []
    taken_slugs: set[str] = set()
    for c in sorted(by_qid.values(), key=lambda c: (c.start, c.wikidata_id)):
        if c.lat is None or c.lon is None:
            continue
        if not (NL_LAT_MIN <= c.lat <= NL_LAT_MAX and NL_LON_MIN <= c.lon <= NL_LON_MAX):
            continue
        end = c.end or c.start
        if end < c.start or end < today:
            continue
        if (end - c.start).days > _MAX_DURATION_DAYS:
            continue
        slug = _unique_slug(slugify(c.name), c, taken_slugs)
        if slug is None:
            log.warning("events.research.slug_exhausted", qid=c.wikidata_id)
            continue
        try:
            events.append(
                Event(
                    slug=slug,
                    name=c.name,
                    kind=c.kind,
                    start_date=c.start,
                    end_date=end,
                    lat=c.lat,
                    lon=c.lon,
                    venue_name=c.venue_name,
                    municipality=c.municipality,
                    website=c.website,
                    wikidata_id=c.wikidata_id,
                    updated_at=now,
                )
            )
            taken_slugs.add(slug)
        except ValidationError:
            log.warning("events.research.invalid_candidate", qid=c.wikidata_id)
    return events


def _unique_slug(base: str, c: Candidate, taken: set[str]) -> str | None:
    if not base:
        return None
    for candidate in (base, f"{base}-{c.start.year}", f"{base}-{c.wikidata_id.lower()}"):
        if candidate not in taken:
            return candidate[:80]
    return None


def slugify(name: str) -> str:
    """'Pinkpop 2026' -> 'pinkpop-2026'; diacritics stripped, ascii-only."""
    ascii_name = (
        unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode("ascii")
    )
    slug = re.sub(r"[^a-z0-9]+", "-", ascii_name.lower()).strip("-")
    return slug[:80].rstrip("-")
