"""Domain model for researched events."""

from __future__ import annotations

from datetime import date, datetime
from typing import Literal, Self

from pydantic import BaseModel, Field, model_validator

from openweer.api._bbox import NL_LAT_MAX, NL_LAT_MIN, NL_LON_MAX, NL_LON_MIN

EventKind = Literal["festival", "sport", "cultural", "national"]

SLUG_PATTERN = r"^[a-z0-9-]{1,80}$"


class FaqItem(BaseModel):
    """One generated Q&A pair, rendered as FAQPage structured data."""

    question: str = Field(min_length=1, max_length=300)
    answer: str = Field(min_length=1, max_length=1000)


class Event(BaseModel):
    """A single event edition with a venue inside the Netherlands."""

    slug: str = Field(pattern=SLUG_PATTERN)
    name: str = Field(min_length=1, max_length=200)
    kind: EventKind
    start_date: date
    end_date: date
    lat: float = Field(ge=NL_LAT_MIN, le=NL_LAT_MAX)
    lon: float = Field(ge=NL_LON_MIN, le=NL_LON_MAX)
    venue_name: str | None = None
    municipality: str | None = None
    website: str | None = None
    description_nl: str | None = None
    faq: list[FaqItem] = Field(default_factory=list)
    wikidata_id: str = Field(pattern=r"^Q\d+$")
    updated_at: datetime

    @model_validator(mode="after")
    def _dates_ordered(self) -> Self:
        if self.end_date < self.start_date:
            raise ValueError("end_date must be on or after start_date")
        return self
