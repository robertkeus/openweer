"""Fetches each new ICON-D2 run once all of it is out."""

from __future__ import annotations

from openweer.dwd.icon import (
    ICON_HOURS,
    RUN_EVERY,
    icon_folder,
    icon_runs,
    rain_filename,
    run_name,
    run_urls,
)
from openweer.ingest.run_loop import ModelFeed, ModelRunLoop


class DwdIconLoop(ModelRunLoop):
    """Keeps the last runs in `raw/dwd_icon_d2/<run>/`."""

    feed = ModelFeed(
        name="dwd.icon",
        every=RUN_EVERY,
        look_back=3,
        folder=icon_folder,
        run_name=run_name,
        urls=run_urls,
        last_file=rain_filename(ICON_HOURS[-1]),
        runs=icon_runs,
    )


__all__ = ["DwdIconLoop"]
