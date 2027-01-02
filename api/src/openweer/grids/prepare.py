"""Makes the grids that answers need, and removes those of the past.

Runs in a process of its own (`python -m openweer.grids`): reading a weather file takes a
lot of memory for a moment, and the end of a process gives all of that back.
"""

from __future__ import annotations

import time
from collections.abc import Sequence
from datetime import datetime, timedelta
from pathlib import Path

from openweer._logging import get_logger
from openweer.dwd.icon import icon_folder, icon_runs
from openweer.dwd.radar import rv_file_for, rv_files, rv_folder
from openweer.grids.store import (
    DWD_NOWCAST,
    DWD_OBSERVED,
    FOLDER,
    HARMONIE,
    ICON,
    KNMI_NOWCAST,
    KNMI_OBSERVED,
    SUFFIX,
    UK_RADAR,
    UKV,
    Kind,
    grid_for,
    grid_path,
)
from openweer.ingest.storage import IngestStorage
from openweer.knmi.datasets import DatasetKey, get_dataset
from openweer.knmi.radar_files import knmi_radar_files
from openweer.metoffice.radar import radar_files, radar_folder
from openweer.metoffice.ukv import ukv_folder, ukv_runs

log = get_logger(__name__)

# Two hours of history, and some room for a file that is late.
_HISTORY = timedelta(hours=2, minutes=15)
# The one before the newest stays, for who is still reading it.
_KEEP = 2
_ABANDONED_S = 600.0

Work = tuple[Kind, Path]


def missing_grids(data_dir: Path) -> list[Work]:
    """What has to be made now, most urgent first."""
    wanted = dict.fromkeys(_newest(data_dir, 1) + _history(data_dir))  # each one once
    return [work for work in wanted if not grid_path(*work).exists()]


def prepare(data_dir: Path) -> int:
    """Make what is missing and clear what is old. Returns how many were made."""
    work = missing_grids(data_dir)
    for kind, source in work:
        started = time.monotonic()
        grid = grid_for(kind, source)
        log.info(
            "grids.made",
            kind=kind.name,
            file=source.name,
            moments=len(grid.times),
            seconds=round(time.monotonic() - started, 2),
        )
    _prune(data_dir)
    return len(work)


def _newest(data_dir: Path, count: int) -> list[Work]:
    """The last `count` radar forecasts and model runs."""
    tars = _raw(data_dir, "harmonie").glob("*.tar")
    sources: tuple[tuple[Kind, Sequence[Path]], ...] = (
        (KNMI_NOWCAST, [p for _, p in _knmi(data_dir)[-count:]]),
        (DWD_NOWCAST, _german(data_dir, count)),
        (HARMONIE, sorted(tars)[-count:]),
        (ICON, icon_runs(icon_folder(data_dir))[-count:]),
        (UKV, ukv_runs(ukv_folder(data_dir))[-count:]),
    )
    return [(kind, path) for kind, paths in sources for path in paths]


def _german(data_dir: Path, count: int) -> list[Path]:
    """The newest, after the ones that go with KNMI's last files, which can be older."""
    files = rv_files(rv_folder(data_dir))
    beside = [rv_file_for(files, at) for at, _ in _knmi(data_dir)[-count:]]
    return [path for path in beside if path is not None] + [path for _, path in files[-count:]]


def _history(data_dir: Path) -> list[Work]:
    """The radar images of the past hours, newest first.

    Every answer starts at KNMI's last file. Of the others all files count, which is three
    hours: they can be ahead of KNMI.
    """
    knmi = _knmi(data_dir)
    recent = [path for at, path in knmi if at >= knmi[-1][0] - _HISTORY]
    sources: tuple[tuple[Kind, Sequence[Path]], ...] = (
        (UK_RADAR, [path for _, path in radar_files(radar_folder(data_dir))]),
        (KNMI_OBSERVED, recent),
        (DWD_OBSERVED, [path for _, path in rv_files(rv_folder(data_dir))]),
    )
    return [(kind, path) for kind, paths in sources for path in reversed(paths)]


def _prune(data_dir: Path) -> None:
    keep = {grid_path(*work) for work in _newest(data_dir, _KEEP) + _history(data_dir)}
    for folder in (data_dir / "raw").glob(f"*/{FOLDER}"):
        for path in folder.iterdir():
            if path.suffix == SUFFIX and path not in keep:
                path.unlink(missing_ok=True)
            elif path.suffix == ".part" and time.time() - path.stat().st_mtime > _ABANDONED_S:
                path.unlink(missing_ok=True)


def _knmi(data_dir: Path) -> list[tuple[datetime, Path]]:
    return knmi_radar_files(_raw(data_dir, "radar_forecast"))


def _raw(data_dir: Path, dataset_key: DatasetKey) -> Path:
    return IngestStorage(data_dir).raw_dir(get_dataset(dataset_key))


__all__ = ["missing_grids", "prepare"]
