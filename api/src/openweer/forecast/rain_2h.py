"""2-hour minute-by-minute rain forecast at a (lat, lon).

Given the latest `radar_forecast` HDF5 file (25 sub-images at 5-min cadence
from t=0 to t=+120 min), sample the mm/h value at the requested point in
each sub-image. Returns a typed result; the API layer just serialises.
"""

from __future__ import annotations

from collections.abc import Iterable, Sequence
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path

import numpy as np
from rasterio.warp import transform as warp_transform

from openweer.forecast.file_cache import once_per_file
from openweer.tiler.radar_choice import dwd_steps, is_knmi_area
from openweer.tiler.radar_dwd import read_radar_dwd
from openweer.tiler.radar_hdf5 import RadarSubImage, read_radar_hdf5

_read_nowcast = once_per_file(read_radar_hdf5, keep=1)
_read_dwd_nowcast = once_per_file(read_radar_dwd, keep=1)


@dataclass(frozen=True, slots=True)
class RainSample:
    """One time-step of the per-location rain forecast."""

    minutes_ahead: int
    mm_per_h: float
    valid_at: datetime


@dataclass(frozen=True, slots=True)
class RainNowcast:
    """The 2-hour forecast at one (lat, lon) point.

    `samples` only holds the moments the radar has a value for, so it is empty
    where the radar cannot see.
    """

    lat: float
    lon: float
    analysis_at: datetime
    samples: tuple[RainSample, ...]

    def as_dict(self) -> dict[str, object]:
        return {
            "lat": self.lat,
            "lon": self.lon,
            "analysis_at": self.analysis_at.isoformat(),
            "samples": [
                {
                    "minutes_ahead": s.minutes_ahead,
                    "mm_per_h": s.mm_per_h,
                    "valid_at": s.valid_at.isoformat(),
                }
                for s in self.samples
            ],
        }


def sample_rain_nowcast(
    hdf5_path: Path, *, lat: float, lon: float, dwd_dir: Path | None = None
) -> RainNowcast:
    """Sample mm/h at (lat, lon) for every five minutes of the forecast.

    `dwd_dir` holds the German files, for places beyond KNMI's area.
    """
    sub_images = _read_nowcast(hdf5_path)
    if not sub_images:
        raise ValueError(f"No sub-images in {hdf5_path}")

    return _nowcast(sub_images, lat, lon, dwd_dir)


def sample_rain_nowcasts(
    hdf5_path: Path,
    points: Sequence[tuple[float, float]],
    *,
    dwd_dir: Path | None = None,
) -> list[RainNowcast]:
    """Sample multiple (lat, lon) points against a single HDF5 file.

    For a national snapshot, e.g. one nowcast per major NL city.
    """
    if not points:
        return []
    sub_images = _read_nowcast(hdf5_path)
    if not sub_images:
        raise ValueError(f"No sub-images in {hdf5_path}")
    return [_nowcast(sub_images, lat, lon, dwd_dir) for lat, lon in points]


def _nowcast(
    knmi: Sequence[RadarSubImage], lat: float, lon: float, dwd_dir: Path | None
) -> RainNowcast:
    """From DWD beyond KNMI's area, and from KNMI where DWD has nothing."""
    analysis = knmi[0].valid_at
    samples: list[RainSample] = []
    if dwd_dir is not None and not is_knmi_area(lat, lon):
        german = dwd_steps(dwd_dir, [s.valid_at for s in knmi], _read_dwd_nowcast)
        samples = sample_grids(german.values(), lat, lon, analysis)
    if not samples:
        samples = sample_grids(knmi, lat, lon, analysis)
    return RainNowcast(lat=lat, lon=lon, analysis_at=analysis, samples=tuple(samples))


def sample_grids(
    grids: Iterable[RadarSubImage], lat: float, lon: float, analysis_at: datetime
) -> list[RainSample]:
    """One sample per grid that has a value at (lat, lon)."""
    samples = (_sample_grid(grid, lat, lon, analysis_at) for grid in grids)
    return [s for s in samples if s is not None]


def _sample_grid(
    sub: RadarSubImage, lat: float, lon: float, analysis_at: datetime
) -> RainSample | None:
    """The value of one grid at (lat, lon). None where it has no data: that is not "dry"."""
    src_x, src_y = warp_transform("EPSG:4326", sub.crs, [lon], [lat])
    col = round((src_x[0] - sub.transform.c) / sub.transform.a)
    row = round((src_y[0] - sub.transform.f) / sub.transform.e)

    h, w = sub.mm_per_h.shape
    if not (0 <= row < h and 0 <= col < w):
        return None
    value = float(sub.mm_per_h[row, col])
    if np.isnan(value):
        return None

    minutes = round((sub.valid_at - analysis_at).total_seconds() / 60.0)
    return RainSample(minutes_ahead=minutes, mm_per_h=value, valid_at=sub.valid_at)
