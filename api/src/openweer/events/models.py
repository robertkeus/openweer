"""Domain model for researched events."""

from __future__ import annotations

from datetime import date, datetime
from typing import Annotated, Literal, Self

from pydantic import BaseModel, Field, model_validator

from openweer.api._bbox import (
    COVER_LAT_MAX,
    COVER_LAT_MIN,
    COVER_LON_MAX,
    COVER_LON_MIN,
    check_covered,
)

Country = Literal["nl", "be", "de", "gb"]
Lang = Literal["nl", "en", "fr", "de"]
#: Who measured: the weather service of the Netherlands, Germany or Belgium.
MeasuredBy = Literal["KNMI", "DWD", "RMI"]
EventKind = Literal["festival", "sport", "cultural", "national"]

SLUG_PATTERN = r"^[a-z0-9-]{1,80}$"
WIKIDATA_PATTERN = r"^Q\d+$"


class FaqItem(BaseModel):
    """One generated Q&A pair, rendered as FAQPage structured data."""

    question: str = Field(min_length=1, max_length=300)
    answer: str = Field(min_length=1, max_length=1000)


class EventText(BaseModel):
    """What we say about an event in one of the other languages."""

    description: str = Field(min_length=1)
    faq: list[FaqItem] = Field(default_factory=list)


class HistoryYear(BaseModel):
    """What was measured on the days of the event in one earlier year."""

    year: int = Field(ge=1951, le=2100)
    max_c: float = Field(ge=-30, le=50)
    rain_mm: float = Field(ge=0, le=1000)


class EventHistory(BaseModel):
    """Measured weather on the event's days in earlier years (not a forecast)."""

    station: str = Field(min_length=1, max_length=60)
    source: MeasuredBy = "KNMI"
    #: "date": the same calendar days; "easter": the days moved along with Easter.
    basis: Literal["date", "easter"]
    avg_max_c: float = Field(ge=-30, le=50)
    dry_days_pct: int = Field(ge=0, le=100)
    years: list[HistoryYear] = Field(min_length=1)


class EventBase(BaseModel):
    """What every event edition has: a name, days and a place we cover."""

    slug: str = Field(pattern=SLUG_PATTERN)
    name: str = Field(min_length=1, max_length=200)
    #: The language of the name; it is the same on every page.
    name_lang: Lang = "nl"
    country: Country = "nl"
    kind: EventKind
    start_date: date
    end_date: date
    lat: float = Field(ge=COVER_LAT_MIN, le=COVER_LAT_MAX)
    lon: float = Field(ge=COVER_LON_MIN, le=COVER_LON_MAX)
    venue_name: str | None = None
    municipality: str | None = None
    website: str | None = None
    description_nl: str | None = None
    faq: list[FaqItem] = Field(default_factory=list)
    updated_at: datetime

    @model_validator(mode="after")
    def _dates_ordered_and_covered(self) -> Self:
        if self.end_date < self.start_date:
            raise ValueError("end_date must be on or after start_date")
        check_covered(self.lat, self.lon)
        return self


class Event(EventBase):
    """An event found on Wikidata and kept in the database."""

    wikidata_id: str = Field(pattern=WIKIDATA_PATTERN)


class CuratedEvent(EventBase):
    """An event we looked up ourselves, with the page that proves its dates."""

    source_url: str = Field(pattern=r"^https://")
    checked_at: date
    #: The same edition on Wikidata (men and women can have one each): ours wins.
    wikidata_ids: list[Annotated[str, Field(pattern=WIKIDATA_PATTERN)]] = []
    #: Days between Easter Sunday and the start, for events that move with it.
    easter_offset: int | None = Field(default=None, ge=-60, le=60)
    #: The same text in the other languages. Without one, a page shows the Dutch.
    translations: dict[Lang, EventText] = Field(default_factory=dict)
    history: EventHistory | None = None


class PublicEvent(EventBase):
    """An event as the API returns it, whichever source it came from."""

    wikidata_id: str | None = None
    source_url: str | None = None
    checked_at: date | None = None
    translations: dict[Lang, EventText] = Field(default_factory=dict)
    history: EventHistory | None = None

    @classmethod
    def of(cls, event: EventBase) -> Self:
        return cls.model_validate(event.model_dump())
