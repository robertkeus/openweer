"""The Met Office's rain at any moment: the last image before it, pushed on to it.

The map and the answer for one place both look here, so they never disagree.
"""

from __future__ import annotations

from collections.abc import Iterable
from datetime import datetime, timedelta
from functools import lru_cache
from pathlib import Path
from threading import Lock

import numpy as np

from openweer._logging import get_logger
from openweer.metoffice.radar import FURTHEST, radar_files
from openweer.tiler.odim import read_odim
from openweer.tiler.radar_hdf5 import RadarSubImage
from openweer.tiler.radar_motion import MovingRain, moving_rain

log = get_logger(__name__)

# Further apart, a shower can no longer be recognised from one image to the next.
_LONGEST_STEP = timedelta(minutes=30)
_lock = Lock()


def read_radar_uk(path: Path) -> list[RadarSubImage]:
    """The one image in a file, in mm/h."""
    return [read_odim(path, name=path.stem, to_mm_per_h=1.0)]


def uk_radar_at(files: Iterable[tuple[datetime, Path]], moment: datetime) -> Path | None:
    """The image to use for `moment`: the last one before it, unless that is too old."""
    recent = [path for at, path in files if moment - FURTHEST <= at <= moment]
    return recent[-1] if recent else None


def uk_rain_from(path: Path) -> MovingRain | None:
    """The same as `read_uk_rain`, remembering the last ones. For drawing many frames."""
    with _lock:
        return _remembered(path)


def read_uk_rain(path: Path) -> MovingRain | None:
    """The image in `path` with its motion. None when it cannot be read."""
    earlier = {p: at for at, p in radar_files(path.parent) if p.name <= path.name}
    measured_at = earlier.pop(path, None)
    if measured_at is None:
        return None
    before = [p for p, at in earlier.items() if measured_at - at <= _LONGEST_STEP]
    return _read_pair(before[-1] if before else None, path)


# Room for the images of the past two hours, which are still on the map.
_remembered = lru_cache(maxsize=10)(read_uk_rain)


def _read_pair(previous: Path | None, path: Path) -> MovingRain | None:
    try:
        latest = read_radar_uk(path)[0]
    except Exception:
        log.exception("radar_uk.read_failed", file=path.name)
        return None
    if not np.isfinite(latest.mm_per_h).any():
        return None
    try:
        return moving_rain(read_radar_uk(previous)[0] if previous else None, latest)
    except Exception:
        log.exception("radar_uk.motion_failed", file=path.name)
        return moving_rain(None, latest)


__all__ = ["read_radar_uk", "read_uk_rain", "uk_radar_at", "uk_rain_from"]
