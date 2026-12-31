"""Rain-rate colormap (mm/h → RGBA).

Reads monotonically from "barely raining" to "exceptional": three blue
tiers for the light end (water = blue), then yellow / orange / red for
the heavy bands, and magenta for exceptional. Green is deliberately
absent because mid-spectrum green pops perceptually and misleads users
into reading it as the peak. Below 0.1 mm/h is fully transparent so the
basemap shines through dry pixels (NaN is treated the same as dry).
"""

from __future__ import annotations

from typing import Final

import numpy as np

# (lower_bound_mm_per_h, R, G, B, A). The first row's lower bound is the cutoff
# below which pixels are fully transparent.
_STOPS: Final[tuple[tuple[float, int, int, int, int], ...]] = (
    (0.0, 0, 0, 0, 0),
    (0.1, 155, 195, 241, 130),
    (0.5, 92, 142, 232, 180),
    (1.0, 31, 93, 208, 220),
    (2.0, 245, 213, 45, 240),
    (5.0, 245, 159, 45, 250),
    (10.0, 230, 53, 61, 255),
    (20.0, 163, 21, 31, 255),
    (50.0, 192, 38, 211, 255),
)

_ROWS_AT_ONCE = 256

#: Public, read-only view of the colormap stops for documentation/inspection.
RAIN_COLORMAP: Final = _STOPS


def apply_rain_colormap(mm_per_h: np.ndarray) -> np.ndarray:
    """Map an (H, W) float array of mm/h into an (H, W, 4) uint8 RGBA image.

    NaN values are rendered fully transparent. Negative values are clamped to 0.
    """
    if mm_per_h.ndim != 2:
        raise ValueError(f"Expected 2D array, got shape {mm_per_h.shape}")

    bounds = np.array([stop[0] for stop in _STOPS], dtype=np.float32)
    colors = np.array([stop[1:] for stop in _STOPS], dtype=np.uint8)
    rgba = np.empty((*mm_per_h.shape, 4), dtype=np.uint8)
    # A few rows at a time: the index takes eight bytes per pixel, which adds up
    # to hundreds of megabytes for the whole map.
    for top in range(0, len(mm_per_h), _ROWS_AT_ONCE):
        rows = slice(top, top + _ROWS_AT_ONCE)
        # `side="right"` minus 1 gives the largest stop that is not above the
        # value. The smallest is 0, so negative and missing values count as dry.
        wet = np.nan_to_num(mm_per_h[rows], nan=0.0).clip(min=0.0)
        rgba[rows] = colors[np.searchsorted(bounds, wet, side="right") - 1]
    return rgba
