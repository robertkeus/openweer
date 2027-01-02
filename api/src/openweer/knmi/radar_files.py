"""KNMI's radar forecasts on disk, by the time of their first image."""

from __future__ import annotations

from datetime import UTC, datetime
from pathlib import Path


def knmi_radar_files(folder: Path) -> list[tuple[datetime, Path]]:
    """Every file in `folder` with its analysis time, oldest first."""
    found = ((_moment(path), path) for path in folder.glob("*.h5"))
    return sorted((moment, path) for moment, path in found if moment is not None)


def _moment(path: Path) -> datetime | None:
    """KNMI ends the name with the analysis time: `RAD_NL25_RAC_FM_202612241720.h5`."""
    try:
        return datetime.strptime(path.stem[-12:], "%Y%m%d%H%M").replace(tzinfo=UTC)
    except ValueError:
        return None


__all__ = ["knmi_radar_files"]
