"""Where OpenWeer answers, for checking coordinates at the API boundary (OWASP A03).

There are two areas. The first holds the Netherlands, Belgium and Germany: KNMI's
radar covers the first two and DWD's the third. The second holds the United Kingdom,
with the Met Office's radar. Both also have corners that no radar sees; the radar
itself says so there. KNMI's HARMONIE files stop at 49 degrees north and 11.3
degrees east.

`COVER_*` is the smallest box around both, for the limits of a single number. The
corners in between belong to neither, so `is_covered` has the last word.

`NL_*` is for what stays Dutch, such as the events. That box is a few tenths of
a degree wider than the border, so places on the coast still fit.
"""

from __future__ import annotations

from typing import Annotated
from zoneinfo import ZoneInfo

from fastapi import HTTPException, status
from fastapi import Path as PathParam

from openweer.tiler.radar_choice import CONTINENT_AREA, UK_AREA, is_uk_area

COVER_LON_MIN: float = min(CONTINENT_AREA[0], UK_AREA[0])
COVER_LAT_MIN: float = min(CONTINENT_AREA[1], UK_AREA[1])
COVER_LON_MAX: float = max(CONTINENT_AREA[2], UK_AREA[2])
COVER_LAT_MAX: float = max(CONTINENT_AREA[3], UK_AREA[3])

NL_LAT_MIN: float = 50.0
NL_LAT_MAX: float = 54.0
NL_LON_MIN: float = 3.0
NL_LON_MAX: float = 8.0

NOT_COVERED = "Deze plek ligt buiten het gebied van OpenWeer."

_AMSTERDAM = ZoneInfo("Europe/Amsterdam")
_LONDON = ZoneInfo("Europe/London")

LatPath = Annotated[float, PathParam(ge=COVER_LAT_MIN, le=COVER_LAT_MAX, examples=[52.37])]
LonPath = Annotated[float, PathParam(ge=COVER_LON_MIN, le=COVER_LON_MAX, examples=[4.89])]


def is_covered(lat: float, lon: float) -> bool:
    lon_min, lat_min, lon_max, lat_max = CONTINENT_AREA
    continent = lon_min <= lon <= lon_max and lat_min <= lat <= lat_max
    return continent or is_uk_area(lat, lon)


def require_covered(lat: LatPath, lon: LonPath) -> None:
    """Route dependency: 422 for a place in neither area, as for any other bad coordinate."""
    if not is_covered(lat, lon):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, detail=NOT_COVERED)


def check_covered(lat: float, lon: float) -> None:
    """The same for a request body: pydantic turns a ValueError into a 422."""
    if not is_covered(lat, lon):
        raise ValueError(NOT_COVERED)


def time_zone(lat: float, lon: float) -> ZoneInfo:
    """The clock people use at this place."""
    return _LONDON if is_uk_area(lat, lon) else _AMSTERDAM
