"""Bounding boxes for coordinate validation at the API boundary (OWASP A03).

`COVER_*` is where OpenWeer answers: the Netherlands and Belgium. All of it lies
inside the grid of KNMI's radar composite, which includes the Belgian radars,
and inside that of the HARMONIE model.

`NL_*` is for what stays Dutch, such as the events. That box is a few tenths of
a degree wider than the border, so places on the coast still fit.
"""

from __future__ import annotations

COVER_LAT_MIN: float = 49.4
COVER_LAT_MAX: float = 54.0
COVER_LON_MIN: float = 2.4
COVER_LON_MAX: float = 8.0

NL_LAT_MIN: float = 50.0
NL_LAT_MAX: float = 54.0
NL_LON_MIN: float = 3.0
NL_LON_MAX: float = 8.0
