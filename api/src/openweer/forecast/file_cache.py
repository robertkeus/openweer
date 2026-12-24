"""KNMI files in memory, read once.

Reading is what makes a rain answer slow: dozens of radar files, and hundreds of
megabytes of HARMONIE. KNMI never changes a file after publishing it, so what
was read once holds until a newer file takes its place.
"""

from __future__ import annotations

from collections.abc import Callable, Iterable
from functools import lru_cache
from pathlib import Path
from threading import Lock

from openweer._logging import get_logger
from openweer.tiler.radar_hdf5 import RadarSubImage

log = get_logger(__name__)

Grids = tuple[RadarSubImage, ...]


def once_per_file(
    read: Callable[[Path], Iterable[RadarSubImage]], *, keep: int
) -> Callable[[Path], Grids]:
    """`read`, remembering its last `keep` files.

    One caller reads and the others wait for it. A file that cannot be read has
    no grids, and is not tried again for every request.
    """

    @lru_cache(maxsize=keep)
    def attempt(path: Path) -> Grids:
        try:
            return tuple(read(path))
        except Exception:
            log.exception("forecast.read_failed", path=str(path))
            return ()

    lock = Lock()

    def cached(path: Path) -> Grids:
        with lock:
            return attempt(path)

    return cached
