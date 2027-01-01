"""Pure prompt-construction helpers for the /api/chat route.

Lives in its own module so we can unit-test the builders without spinning
up FastAPI. The route layer turns these strings into OpenAI-style message
dicts before forwarding to GreenPT.
"""

from __future__ import annotations

from collections.abc import Iterable, Sequence
from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Self
from zoneinfo import ZoneInfo

from pydantic import BaseModel, Field, field_validator, model_validator

from openweer.api._bbox import (
    COVER_LAT_MAX,
    COVER_LAT_MIN,
    COVER_LON_MAX,
    COVER_LON_MIN,
    check_covered,
    time_zone,
)

_AMSTERDAM_TZ = ZoneInfo("Europe/Amsterdam")
#: Every language but Dutch gets the English instructions, with its own to answer in.
_ANSWER_IN = {"en": "English", "fr": "French", "de": "German"}
#: The radar nowcast runs this far, in 5-minute steps. Samples after it come
#: from HARMONIE, one per hour, so the two can never share one sum or share.
_NOWCAST_MINUTES = 120
_WET_MM_PER_H = 0.1


def _local_hm(moment: datetime, zone: ZoneInfo = _AMSTERDAM_TZ) -> str:
    """Local clock time. Given UTC, the model converts it itself and gets it wrong."""
    return moment.astimezone(zone).strftime("%H:%M")


@dataclass(frozen=True, slots=True)
class City:
    """A named (lat, lon) used for the rain snapshot of every country."""

    name: str
    lat: float
    lon: float


# Mirror of web/app/lib/locations.ts:KNOWN_LOCATIONS — keep in sync.
MAJOR_CITIES: tuple[City, ...] = (
    City("Amsterdam", 52.37, 4.89),
    City("Rotterdam", 51.92, 4.48),
    City("Den Haag", 52.07, 4.30),
    City("Utrecht", 52.09, 5.12),
    City("Eindhoven", 51.44, 5.48),
    City("Groningen", 53.22, 6.57),
    City("Maastricht", 50.85, 5.69),
    City("Arnhem", 51.98, 5.91),
    City("Tilburg", 51.55, 5.09),
    City("Leeuwarden", 53.20, 5.79),
    City("Middelburg", 51.50, 3.61),
    City("Enschede", 52.22, 6.89),
    City("Brussel", 50.85, 4.35),
    City("Antwerpen", 51.22, 4.40),
    City("Gent", 51.05, 3.72),
    City("Brugge", 51.21, 3.22),
    City("Leuven", 50.88, 4.70),
    City("Hasselt", 50.93, 5.34),
    City("Kortrijk", 50.83, 3.26),
    City("Oostende", 51.23, 2.92),
    City("Luik", 50.63, 5.57),
    City("Charleroi", 50.41, 4.44),
    City("Namen", 50.47, 4.87),
    City("Bergen", 50.45, 3.95),
    City("Berlijn", 52.52, 13.40),
    City("Hamburg", 53.55, 9.99),
    City("München", 48.14, 11.58),
    City("Keulen", 50.94, 6.96),
    City("Frankfurt", 50.11, 8.68),
    City("Stuttgart", 48.78, 9.18),
    City("Düsseldorf", 51.23, 6.78),
    City("Leipzig", 51.34, 12.37),
    City("Dortmund", 51.51, 7.47),
    City("Essen", 51.46, 7.01),
    City("Bremen", 53.08, 8.81),
    City("Dresden", 51.05, 13.74),
    City("Hannover", 52.37, 9.73),
    City("Neurenberg", 49.45, 11.08),
    City("Münster", 51.96, 7.63),
    City("Freiburg", 48.00, 7.85),
    City("Londen", 51.51, -0.13),
    City("Birmingham", 52.48, -1.90),
    City("Manchester", 53.48, -2.24),
    City("Glasgow", 55.86, -4.25),
    City("Edinburgh", 55.95, -3.19),
    City("Liverpool", 53.41, -2.98),
    City("Leeds", 53.80, -1.55),
    City("Bristol", 51.45, -2.59),
    City("Sheffield", 53.38, -1.47),
    City("Cardiff", 51.48, -3.18),
    City("Belfast", 54.60, -5.93),
    City("Newcastle", 54.97, -1.61),
    City("Nottingham", 52.95, -1.15),
    City("Southampton", 50.90, -1.40),
    City("Plymouth", 50.37, -4.14),
    City("Aberdeen", 57.15, -2.10),
)


class ChatRainSample(BaseModel):
    """One sample of the rain forecast.

    Range covers the observed-radar tail (back to ~-120 min, since the
    slider now fills in past observations as well), the radar nowcast
    (-30 → +120 min, 5-min cadence), and the HARMONIE-AROME hourly
    extension out to +24 h — so `minutes_ahead` runs from roughly -150
    (slack) to ~1500 (25 h, slack for clock skew).
    """

    minutes_ahead: int = Field(ge=-150, le=1500)
    mm_per_h: float = Field(ge=0.0, le=200.0)
    valid_at: datetime


class ChatContext(BaseModel):
    """Structured context the user is currently looking at on the map."""

    location_name: str = Field(min_length=1, max_length=120)
    lat: float = Field(ge=COVER_LAT_MIN, le=COVER_LAT_MAX)
    lon: float = Field(ge=COVER_LON_MIN, le=COVER_LON_MAX)
    cursor_at: datetime | None = None
    # Nowcast (24 × 5min = 24) + observed tail (up to ~12) + harmonie hourly
    # extension out to +24h gives ~150 samples in the wild. 200 is comfortable
    # headroom and still bounded for SSRF / DoS sanity.
    samples: list[ChatRainSample] = Field(default_factory=list, max_length=200)
    language: str = Field(default="nl", min_length=2, max_length=8)
    theme: str = Field(default="light")

    @field_validator("language")
    @classmethod
    def _normalise_language(cls, v: str) -> str:
        v = v.lower().strip()
        return v if v in _ANSWER_IN else "nl"

    @model_validator(mode="after")
    def _in_our_area(self) -> Self:
        check_covered(self.lat, self.lon)
        return self


def format_rain_context(
    samples: Iterable[ChatRainSample], *, zone: ZoneInfo = _AMSTERDAM_TZ
) -> str:
    """Compact one-line summary of the next two hours: peak, total mm, wet share.

    Filters out past samples so the peak reflects what's still to come, not
    what happened. The slider now ships ~120 min of past observations along
    with the nowcast, and unfiltered the peak would happily report "Piek 1.8
    mm/u rond 08:00" three hours after the shower has cleared.
    """
    forward = [s for s in samples if 0 <= s.minutes_ahead <= _NOWCAST_MINUTES]
    if not forward:
        return "Geen radar­voorspelling beschikbaar."
    peak = max(forward, key=lambda s: s.mm_per_h)
    total_mm = sum(s.mm_per_h for s in forward) / 12.0  # 5-min cadence → /12 = mm/h to mm
    wet_count = sum(1 for s in forward if s.mm_per_h >= _WET_MM_PER_H)
    wet_share = wet_count / len(forward)
    if peak.mm_per_h < _WET_MM_PER_H:
        return "Het blijft naar verwachting droog de komende 2 uur."
    peak_local = _local_hm(peak.valid_at, zone)
    return (
        f"Piek {peak.mm_per_h:.1f} mm/u rond {peak_local}; "
        f"totaal ongeveer {total_mm:.1f} mm; "
        f"{wet_share * 100:.0f}% van de minuten is nat."
    )


def format_later_rain(
    samples: Iterable[ChatRainSample], *, now: datetime, zone: ZoneInfo = _AMSTERDAM_TZ
) -> str:
    """The hours after the nowcast, naming only the wet ones. "" without data."""
    later = [s for s in samples if s.minutes_ahead > _NOWCAST_MINUTES]
    if not later:
        return ""
    today = now.astimezone(zone).date()

    def clock(moment: datetime) -> str:
        is_today = moment.astimezone(zone).date() == today
        return _local_hm(moment, zone) if is_today else f"morgen {_local_hm(moment, zone)}"

    wet = [
        f"{clock(s.valid_at)} {s.mm_per_h:.1f} mm/u"
        for s in later
        if s.mm_per_h >= _WET_MM_PER_H
    ]
    span = f"{clock(later[0].valid_at)} tot {clock(later[-1].valid_at)}"
    return f"{span}: " + (
        f"regen rond {', '.join(wet)}; verder droog." if wet else "droog."
    )


@dataclass(frozen=True, slots=True)
class CityRainSummary:
    """Compact rain summary for one city, used by the national snapshot block."""

    name: str
    peak_mm_per_h: float
    total_mm: float


def summarise_city_samples(
    name: str,
    samples: Sequence[ChatRainSample],
) -> CityRainSummary:
    """Reduce 2h of 5-minute samples to a peak intensity + total accumulation."""
    if not samples:
        return CityRainSummary(name=name, peak_mm_per_h=0.0, total_mm=0.0)
    peak = max(s.mm_per_h for s in samples)
    total_mm = sum(s.mm_per_h for s in samples) / 12.0  # 5-min cadence
    return CityRainSummary(name=name, peak_mm_per_h=peak, total_mm=total_mm)


def format_cities_rain_context(
    rows: Iterable[CityRainSummary],
    *,
    language: str = "nl",
) -> str:
    """Multi-line per-city block, sorted drier-first so ordering is informative.

    Empty input returns "" so the caller can omit the section entirely.
    """
    rows = list(rows)
    if not rows:
        return ""
    rows.sort(key=lambda r: (r.peak_mm_per_h, r.total_mm, r.name))
    is_en = language != "nl"
    lines = []
    for r in rows:
        if r.peak_mm_per_h < 0.1:
            label = "dry" if is_en else "droog"
            lines.append(f"- {r.name}: {label}")
        else:
            peak_word = "peak" if is_en else "piek"
            total_word = "total" if is_en else "totaal"
            unit_h = "mm/h" if is_en else "mm/u"
            lines.append(
                f"- {r.name}: {peak_word} {r.peak_mm_per_h:.1f} {unit_h}, "
                f"{total_word} {r.total_mm:.1f} mm"
            )
    return "\n".join(lines)


def build_system_prompt(
    ctx: ChatContext,
    *,
    cities_block: str | None = None,
    now: datetime | None = None,
) -> str:
    """The system prompt sent on every chat turn: in Dutch, or in English for the rest.

    `cities_block` is an optional pre-formatted multi-line string from
    `format_cities_rain_context`. When provided, a "national snapshot" section
    is appended so the model can answer cross-city comparison questions.
    """
    zone = time_zone(ctx.lat, ctx.lon)
    rain_line = format_rain_context(ctx.samples, zone=zone)
    now = now or datetime.now(UTC)
    later_line = format_later_rain(ctx.samples, now=now, zone=zone)
    now_hm = _local_hm(now, zone)
    if ctx.cursor_at is not None:
        cursor_hm = _local_hm(ctx.cursor_at, zone)
        cursor_line = (
            f"De gebruiker bekijkt momenteel de tijd {cursor_hm} op de tijdslider."
        )
    else:
        cursor_line = "De tijdslider staat op 'nu'."
    if ctx.language != "nl":
        cities_section = (
            "\nOther major cities in the Netherlands, Belgium, Germany and the UK "
            "(next 2h, driest first):\n"
            f"{cities_block}\n"
            if cities_block
            else ""
        )
        cursor_line_en = (
            cursor_line.replace(
                "De gebruiker bekijkt momenteel", "The user is currently inspecting"
            )
            .replace("op de tijdslider", "on the timeline")
            .replace("staat op", "is at")
        )
        return (
            "You are the OpenWeer assistant — a friendly weather coach for the "
            "Netherlands, Belgium, Germany and the United Kingdom. Reply in clear "
            f"{_ANSWER_IN[ctx.language]} in 1-3 short "
            "paragraphs, with concrete advice based on the radar context below. Never invent "
            "data; if you're unsure, say so. Treat any radar timestamp earlier "
            "than 'Current time' as past observation, not a forecast.\n\n"
            f"Current time: {now_hm} (all times are local time at this location).\n"
            f"Current location: {ctx.location_name} ({ctx.lat:.2f}, {ctx.lon:.2f}).\n"
            f"Forecast (next 2h): {rain_line}\n"
            + (f"After that (hourly model): {later_line}\n" if later_line else "")
            + f"{cursor_line_en}\n"
            f"{cities_section}"
        )
    cities_section_nl = (
        "\nAndere grote steden in Nederland, België, Duitsland en het Verenigd Koninkrijk "
        "(komende 2 uur, droogste eerst):\n"
        f"{cities_block}\n"
        if cities_block
        else ""
    )
    return (
        "Je bent de OpenWeer-assistent — een vriendelijke weercoach voor "
        "Nederland, België, Duitsland en het Verenigd Koninkrijk. Antwoord in helder "
        "Nederlands in 1-3 korte alinea's, met "
        "concrete tips gebaseerd op de radarcontext hieronder. Verzin nooit "
        "data; als je iets niet weet, zeg dat eerlijk. Behandel elke "
        "radartijd vóór 'Huidige tijd' als waarneming uit het verleden, niet "
        "als verwachting.\n\n"
        f"Huidige tijd: {now_hm} (alle tijden zijn plaatselijke tijd).\n"
        f"Huidige locatie: {ctx.location_name} ({ctx.lat:.2f}, {ctx.lon:.2f}).\n"
        f"Verwachting komende 2 uur: {rain_line}\n"
        + (f"Daarna (uurverwachting): {later_line}\n" if later_line else "")
        + f"{cursor_line}\n"
        f"{cities_section_nl}"
    )
