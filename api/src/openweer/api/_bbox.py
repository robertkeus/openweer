"""Bounding boxes for coordinate validation at the API boundary (OWASP A03).

`COVER_*` is where OpenWeer answers: the Netherlands, Belgium and Germany. KNMI's
radar composite covers the first two and DWD's the third. The box also holds
corners that neither sees; the radar itself says so there. KNMI's HARMONIE files
stop at 49 degrees north and 11.3 degrees east.

`NL_*` is for what stays Dutch, such as the events. That box is a few tenths of
a degree wider than the border, so places on the coast still fit.
"""

from __future__ import annotations

COVER_LAT_MIN: float = 47.2
COVER_LAT_MAX: float = 55.1
COVER_LON_MIN: float = 2.4
COVER_LON_MAX: float = 15.1

NL_LAT_MIN: float = 50.0
NL_LAT_MAX: float = 54.0
NL_LON_MIN: float = 3.0
NL_LON_MAX: float = 8.0
