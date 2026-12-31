"""Tiler worker — watches the ingest manifests and renders new radar files.

Strategy: poll `data/manifests/latest_<dataset>.json` mtimes once per second.
When a manifest's referenced file is newer than what we've already rendered,
run the pipeline. Polling avoids pulling in `watchdog`/`inotify` for a single
file.
"""

from __future__ import annotations

import asyncio
import os
from dataclasses import dataclass, field
from datetime import UTC, datetime
from pathlib import Path

from openweer._logging import get_logger
from openweer.dwd.icon import icon_folder, latest_icon_run
from openweer.dwd.radar import rv_folder
from openweer.ingest.storage import IngestStorage, ManifestEntry
from openweer.knmi.datasets import Dataset, get_dataset
from openweer.tiler.manifest import ManifestStore
from openweer.tiler.pipeline import DEFAULT_ZOOMS, RadarTilePipeline
from openweer.tiler.uk_layer import UkLayer

log = get_logger(__name__)

DEFAULT_POLL_INTERVAL_S = 1.0
DEFAULT_OBSERVED_KEEP = 12  # ~1 h history at 5-min cadence


@dataclass(slots=True)
class TilerWorker:
    """Drives radar HDF5 → tile rendering on demand."""

    ingest_storage: IngestStorage
    pipeline: RadarTilePipeline
    datasets: tuple[Dataset, ...]
    poll_interval_s: float = DEFAULT_POLL_INTERVAL_S
    observed_keep: int = DEFAULT_OBSERVED_KEEP
    _seen_sources: dict[str, str] = field(default_factory=dict)

    async def run(self) -> None:
        log.info("tiler.start", datasets=[d.key for d in self.datasets])
        # Free space before rendering: a full disk must be able to heal itself.
        self._prune(at_boot=True)
        while True:
            for dataset in self.datasets:
                try:
                    self._maybe_render(dataset)
                except Exception:
                    log.exception("tiler.poll_failed", dataset=dataset.key)
            # One UK frame at a time, so a new Dutch image never waits long.
            drew = self._draw_uk()
            await asyncio.sleep(0 if drew else self.poll_interval_s)

    def _draw_uk(self) -> bool:
        uk = self.pipeline.uk
        if uk is None:
            return False
        try:
            frame = uk.draw_next(self.pipeline.manifest.read().frames, now=datetime.now(UTC))
        except Exception:
            log.exception("tiler.uk_failed")
            return False
        if frame is not None:
            log.debug("tiler.uk_drawn", frame_id=frame.id)
        return frame is not None

    def _prune(self, *, at_boot: bool = False) -> None:
        try:
            if at_boot:
                self.pipeline.clear_staging()
            removed = self.pipeline.prune(observed_keep=self.observed_keep)
        except Exception:
            log.exception("tiler.prune_failed")
            return
        if removed:
            log.info("tiler.pruned", tile_dirs=removed)

    def _maybe_render(self, dataset: Dataset) -> None:
        manifest = self.ingest_storage.read_manifest(dataset)
        if manifest is None:
            return
        source = self._source(dataset, manifest)
        if self._seen_sources.get(dataset.key) == source:
            return
        path = self.ingest_storage.raw_path(dataset, manifest.filename)
        if not path.exists():
            return
        self._render(dataset, manifest, path)
        self._seen_sources[dataset.key] = source

    def _source(self, dataset: Dataset, manifest: ManifestEntry) -> str:
        """What the frames are made of. The hourly ones also follow DWD's newest run."""
        folder = self.pipeline.icon_dir
        run = latest_icon_run(folder) if dataset.key == "harmonie" and folder else None
        return f"{manifest.filename}+{run.name}" if run is not None else manifest.filename

    def _render(self, dataset: Dataset, manifest: ManifestEntry, path: Path) -> None:
        log.info(
            "tiler.render_start",
            dataset=dataset.key,
            filename=manifest.filename,
            bytes=manifest.bytes_written,
        )
        frames = self.pipeline.render_file(path)
        self._prune()
        log.info(
            "tiler.render_done",
            dataset=dataset.key,
            filename=manifest.filename,
            frames=len(frames),
        )


def build_default_worker(
    data_dir: Path,
    *,
    poll_interval_s: float = DEFAULT_POLL_INTERVAL_S,
) -> TilerWorker:
    """Wire up a TilerWorker pointing at the standard data layout."""
    ingest = IngestStorage(data_dir)
    tiles_dir = data_dir / "tiles"
    staging_dir = data_dir / "tiles_staging"
    manifest_path = data_dir / "manifests" / "frames.json"
    tiles_dir.mkdir(parents=True, exist_ok=True)
    staging_dir.mkdir(parents=True, exist_ok=True)
    manifest_path.parent.mkdir(parents=True, exist_ok=True)
    pipeline = RadarTilePipeline(
        tiles_dir=tiles_dir,
        staging_dir=staging_dir,
        manifest=ManifestStore(manifest_path),
        dwd_dir=rv_folder(data_dir),
        icon_dir=icon_folder(data_dir),
        uk=UkLayer(
            data_dir=data_dir,
            tiles_dir=tiles_dir,
            layer_dir=data_dir / "tiles_uk",
            zoom_levels=DEFAULT_ZOOMS,
        ),
    )
    return TilerWorker(
        ingest_storage=ingest,
        pipeline=pipeline,
        datasets=(get_dataset("radar_forecast"), get_dataset("harmonie")),
        poll_interval_s=poll_interval_s,
    )


# Tiny shim so we can import os.path.getmtime without adding a top-level import
# in `_maybe_render` — keeps the file's import block tidy.
def _mtime(p: Path) -> float:
    try:
        return os.path.getmtime(p)
    except OSError:
        return 0.0
