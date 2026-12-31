"""Boundary types for the Live Activity API."""

from __future__ import annotations

from typing import Annotated, Self

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from openweer.api._bbox import (
    COVER_LAT_MAX,
    COVER_LAT_MIN,
    COVER_LON_MAX,
    COVER_LON_MIN,
    check_covered,
)

# Apple gives these tokens no fixed length; today they are about 160 characters.
HEX_PATTERN = r"^[A-Fa-f0-9]{8,512}$"


class LiveActivityPlace(BaseModel):
    """Request body for `PUT /api/live-activities/{token}`."""

    model_config = ConfigDict(extra="forbid")

    latitude: Annotated[float, Field(ge=COVER_LAT_MIN, le=COVER_LAT_MAX)]
    longitude: Annotated[float, Field(ge=COVER_LON_MIN, le=COVER_LON_MAX)]

    @field_validator("latitude", "longitude")
    @classmethod
    def _round_two_decimals(cls, v: float) -> float:
        return round(v, 2)

    @model_validator(mode="after")
    def _in_our_area(self) -> Self:
        check_covered(self.latitude, self.longitude)
        return self


__all__ = ["HEX_PATTERN", "LiveActivityPlace"]
