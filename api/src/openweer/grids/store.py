"""From a weather file to its grid: which kinds there are, and where they are kept.

A grid lies in a folder `grids` next to the file it is made of. The ingest service makes
them (`prepare.py`). One that is missing is made by whoever needs it first.
"""

from __future__ import annotations

import time
from collections.abc import Callable, Iterable, Sequence
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from threading import Lock

from openweer._logging import get_logger
from openweer.grids.file import Grid, open_grid, write_grid
from openweer.tiler.harmonie_grib import read_harmonie_tar
from openweer.tiler.icon_grib import read_icon_run
from openweer.tiler.pipeline import HARMONIE_FORECAST_HOURS
from openweer.tiler.radar_dwd import read_radar_dwd
from openweer.tiler.radar_hdf5 import RadarSubImage, read_radar_hdf5
from openweer.tiler.radar_motion import Motion
from openweer.tiler.radar_uk import read_uk_rain
from openweer.tiler.ukv_netcdf import read_ukv_run

log = get_logger(__name__)

# A new file is left alone this long, because its grid is being made right now. Until
# then the answer comes from the file before it, and no visitor waits.
GRACE_S = 60.0
FOLDER = "grids"
SUFFIX = ".grid"

Contents = tuple[Sequence[RadarSubImage], Motion | None]


@dataclass(frozen=True, slots=True)
class Kind:
    name: str
    read: Callable[[Path], Contents]


def _images(read: Callable[[Path], Sequence[RadarSubImage]]) -> Callable[[Path], Contents]:
    return lambda path: (read(path), None)


def _uk_image(path: Path) -> Contents:
    rain = read_uk_rain(path)
    return ([rain.image], rain.motion) if rain is not None else ([], None)


KNMI_NOWCAST = Kind("knmi-nowcast", _images(read_radar_hdf5))
KNMI_OBSERVED = Kind("knmi-observed", _images(lambda p: read_radar_hdf5(p, first_only=True)))
DWD_NOWCAST = Kind("dwd-nowcast", _images(read_radar_dwd))
DWD_OBSERVED = Kind("dwd-observed", _images(lambda p: read_radar_dwd(p, first_only=True)))
UK_RADAR = Kind("uk-radar", _uk_image)
HARMONIE = Kind(
    "harmonie", _images(lambda p: read_harmonie_tar(p, forecast_hours=HARMONIE_FORECAST_HOURS))
)
ICON = Kind("icon", _images(read_icon_run))
UKV = Kind("ukv", _images(read_ukv_run))

_lock = Lock()


def grid_path(kind: Kind, source: Path) -> Path:
    return source.parent / FOLDER / f"{kind.name}-{source.name}{SUFFIX}"


def grid_for(kind: Kind, source: Path) -> Grid:
    """The grid of `source`, made now if it is not there yet.

    A file that cannot be read gets a grid without moments, so it is not tried again for
    every request.
    """
    path = grid_path(kind, source)
    if path.exists():
        return open_grid(path)
    with _lock:
        if not path.exists():
            try:
                write_grid(path, *kind.read(source))
            except Exception:
                log.exception("grids.read_failed", kind=kind.name, file=source.name)
                write_grid(path, [])
        return open_grid(path)


def newest(kind: Kind, sources: Sequence[Path]) -> Path | None:
    """The last of `sources`, oldest first, that can be used without waiting for it."""
    ready = (source for source in reversed(sources) if _is_ready(kind, source))
    return next(ready, sources[-1] if sources else None)


def usable(kind: Kind, sources: Iterable[tuple[datetime, Path]]) -> list[tuple[datetime, Path]]:
    """Those of `sources` that can be used without waiting, or all when there are none."""
    every = list(sources)
    return [(at, source) for at, source in every if _is_ready(kind, source)] or every


def _is_ready(kind: Kind, source: Path) -> bool:
    if grid_path(kind, source).exists():
        return True
    try:
        return time.time() - source.stat().st_mtime >= GRACE_S
    except FileNotFoundError:
        return False


__all__ = [
    "DWD_NOWCAST",
    "DWD_OBSERVED",
    "FOLDER",
    "GRACE_S",
    "HARMONIE",
    "ICON",
    "KNMI_NOWCAST",
    "KNMI_OBSERVED",
    "SUFFIX",
    "UKV",
    "UK_RADAR",
    "Kind",
    "grid_for",
    "grid_path",
    "newest",
    "usable",
]
