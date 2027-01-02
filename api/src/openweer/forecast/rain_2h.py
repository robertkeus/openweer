"""2-hour minute-by-minute rain forecast at a (lat, lon).

The latest `radar_forecast` file of KNMI has 25 images, five minutes apart, from now to
two hours ahead. This gives the mm/h at the requested point in each of them, read from
its grid (`openweer.grids`). Returns a typed result; the API layer just serialises.
"""

from __future__ import annotations

from collections.abc import Iterable, Sequence
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path

from openweer.dwd.radar import rv_file_for, rv_files, rv_folder
from openweer.grids.file import Grid
from openweer.grids.store import DWD_NOWCAST, KNMI_NOWCAST, UK_RADAR, grid_for, usable
from openweer.metoffice.radar import radar_files, radar_folder
from openweer.tiler.radar_choice import dwd_step_for, is_knmi_area, is_uk_area
from openweer.tiler.radar_uk import uk_radar_at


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
    hdf5_path: Path, *, lat: float, lon: float, data_dir: Path | None = None
) -> RainNowcast:
    """Sample mm/h at (lat, lon) for every five minutes of the forecast.

    `data_dir` holds the other radars' files, for places beyond KNMI's area.
    """
    return sample_rain_nowcasts(hdf5_path, [(lat, lon)], data_dir=data_dir)[0]


def sample_rain_nowcasts(
    hdf5_path: Path,
    points: Sequence[tuple[float, float]],
    *,
    data_dir: Path | None = None,
) -> list[RainNowcast]:
    """Sample multiple (lat, lon) points against one radar forecast.

    For a national snapshot, e.g. one nowcast per major NL city.
    """
    if not points:
        return []
    knmi = grid_for(KNMI_NOWCAST, hdf5_path)
    if not knmi.times:
        raise ValueError(f"No images in {hdf5_path}")
    return [_nowcast(knmi, lat, lon, data_dir) for lat, lon in points]


def _nowcast(knmi: Grid, lat: float, lon: float, data_dir: Path | None) -> RainNowcast:
    """From the Met Office in the UK and from DWD beyond KNMI's area.

    KNMI steps in where DWD has nothing. In the UK it does not: the map would be
    empty there, and KNMI's radars are too far away to be right.
    """
    analysis = knmi.times[0]
    samples: list[RainSample] = []
    if data_dir is not None and is_uk_area(lat, lon):
        samples = uk_samples(radar_folder(data_dir), knmi.times, lat, lon, analysis)
        return RainNowcast(lat=lat, lon=lon, analysis_at=analysis, samples=tuple(samples))
    if data_dir is not None and not is_knmi_area(lat, lon):
        samples = _german_samples(rv_folder(data_dir), knmi.times, lat, lon)
    if not samples:
        samples = sample_grid(knmi, lat, lon, analysis)
    return RainNowcast(lat=lat, lon=lon, analysis_at=analysis, samples=tuple(samples))


def _german_samples(
    folder: Path, moments: Sequence[datetime], lat: float, lon: float
) -> list[RainSample]:
    path = rv_file_for(usable(DWD_NOWCAST, rv_files(folder)), moments[0])
    if path is None:
        return []
    grid = grid_for(DWD_NOWCAST, path)
    values = grid.at(lat, lon)
    steps = dwd_step_for(grid.times, moments)
    return _samples(((moment, values[step]) for moment, step in steps.items()), moments[0])


def uk_samples(
    folder: Path, moments: Iterable[datetime], lat: float, lon: float, analysis_at: datetime
) -> list[RainSample]:
    """What the map shows at each moment: the last radar image before it, pushed on to it."""
    files = usable(UK_RADAR, radar_files(folder))
    found: list[tuple[datetime, float | None]] = []
    for moment in moments:
        path = uk_radar_at(files, moment)
        if path is not None:
            found.append((moment, grid_for(UK_RADAR, path).moved_to(lat, lon, moment)))
    return _samples(found, analysis_at)


def sample_grid(grid: Grid, lat: float, lon: float, analysis_at: datetime) -> list[RainSample]:
    """One sample per moment for which the grid has a value at (lat, lon)."""
    return _samples(zip(grid.times, grid.at(lat, lon), strict=True), analysis_at)


def _samples(
    found: Iterable[tuple[datetime, float | None]], analysis_at: datetime
) -> list[RainSample]:
    """Without the moments that have no data: that is not "dry"."""
    return [
        RainSample(
            minutes_ahead=round((moment - analysis_at).total_seconds() / 60.0),
            mm_per_h=value,
            valid_at=moment,
        )
        for moment, value in found
        if value is not None
    ]
