"""Whether a place is in Germany, for choosing its forecast model.

The radar has its own division (`tiler/radar_choice.py`), which follows what the
radars see. This one follows the border, so nothing changes for the neighbours.
"""

from __future__ import annotations

from openweer.tiler.radar_choice import KNMI_AREA

# Germany's westernmost longitude at every twentieth of a degree from 49.4 to 53.8 north.
# Made with Natural Earth, public domain.
_FIRST_LAT = 49.4
_ROWS_PER_DEGREE = 20
# About a kilometre and a half, for bends in the border between two rows.
_MARGIN = 0.02
_WEST_EDGE = (
    6.52, 6.45, 6.34, 6.35, 6.38, 6.41, 6.49, 6.50, 6.49, 6.29,
    6.21, 6.15, 6.12, 6.10, 6.11, 6.12, 6.16, 6.22, 6.28, 6.35,
    6.35, 6.33, 6.19, 6.17, 6.24, 6.15, 6.10, 5.99, 6.00, 6.05,
    6.06, 6.00, 5.87, 5.87, 6.03, 6.14, 6.06, 6.09, 6.13, 6.20,
    6.19, 6.20, 6.20, 6.14, 6.08, 6.08, 6.02, 5.95, 5.94, 6.06,
    6.72, 6.79, 6.78, 6.67, 6.75, 6.87, 6.96, 7.02, 7.02, 7.04,
    7.02, 6.78, 6.69, 6.71, 6.71, 7.04, 7.05, 7.05, 7.06, 7.08,
    7.13, 7.17, 7.19, 7.19, 7.19, 7.18, 7.20, 7.21, 7.23, 7.04,
    7.02, 7.02, 7.05, 7.14, 7.11, 7.20, 7.69, 8.52, 8.54,
)


def is_germany(lat: float, lon: float) -> bool:
    """Also true for what lies south and east of KNMI's area, where only DWD's model counts.

    Between two rows the easternmost of both borders counts, in favour of the neighbour.
    """
    if lat < KNMI_AREA[1] or lon > KNMI_AREA[2]:
        return True
    row = int((lat - _FIRST_LAT) * _ROWS_PER_DEGREE)
    edges = _WEST_EDGE[row : row + 2]
    return bool(edges) and lon > max(edges) + _MARGIN


__all__ = ["is_germany"]
