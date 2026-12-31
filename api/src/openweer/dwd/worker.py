"""Fetches DWD's radar composite, three to five minutes after its analysis time."""

from __future__ import annotations

from datetime import datetime

from openweer.dwd.radar import CADENCE, RV_BASE_URL, rv_filename, rv_files, rv_folder
from openweer.ingest.radar_loop import RadarFeed, RadarLoop


def _url(analysis_at: datetime) -> str:
    return f"{RV_BASE_URL}/{rv_filename(analysis_at)}"


class DwdRadarLoop(RadarLoop):
    """Keeps `raw/dwd_radar_rv/` filled with the last few hours."""

    feed = RadarFeed(
        name="dwd.radar",
        cadence=CADENCE,
        largest_file=64 * 1024 * 1024,  # a normal one is about 9 MB
        folder=rv_folder,
        filename=rv_filename,
        url=_url,
        files=rv_files,
    )


__all__ = ["DwdRadarLoop"]
