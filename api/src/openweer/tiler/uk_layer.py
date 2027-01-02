"""The UK's part of every frame: drawn on its own, and laid next to the other part.

Drawing one large map instead would no longer fit in the five minutes between two
radar images. The UK's image changes only once per quarter of an hour, so its tiles
are drawn one frame at a time in between, kept in their own folder, and added to the
frame with the same moment. Tiles on the line between both maps hold a part of each.
"""

from __future__ import annotations

import os
import shutil
import tempfile
from collections.abc import Iterable, Iterator
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from pathlib import Path

import numpy as np
from PIL import Image

from openweer._logging import get_logger
from openweer.metoffice.radar import radar_files, radar_folder
from openweer.metoffice.ukv import UKV_HOURS, latest_ukv_run, ukv_folder, ukv_started_at
from openweer.tiler.colormap import apply_rain_colormap
from openweer.tiler.manifest import Frame
from openweer.tiler.radar_choice import UK_AREA
from openweer.tiler.radar_hdf5 import RadarSubImage
from openweer.tiler.radar_uk import uk_radar_at, uk_rain_from
from openweer.tiler.tiling import TILE_SIZE, reproject_to_3857, tile_position, write_zoom
from openweer.tiler.ukv_netcdf import read_ukv_hour

log = get_logger(__name__)

# The radar measures per kilometre and the model per two, so this loses nothing.
_GRID_M = 500
_SOURCE = "source.txt"


@dataclass(slots=True)
class UkLayer:
    """Draws the UK's tiles from the Met Office's files and adds them to the frames."""

    data_dir: Path
    tiles_dir: Path
    layer_dir: Path
    zoom_levels: tuple[int, ...]
    #: What each frame was last drawn from. A file that cannot be drawn counts too.
    _drawn: dict[str, str] = field(default_factory=dict)

    def __post_init__(self) -> None:
        self.tiles_dir = self.tiles_dir.resolve()
        self.layer_dir = self.layer_dir.resolve()
        for source in self.layer_dir.glob(f"*/{_SOURCE}"):
            self._drawn[source.parent.name] = source.read_text(encoding="utf-8")

    # ---- drawing ----

    def draw_next(self, frames: Iterable[Frame], *, now: datetime) -> Frame | None:
        """Draw the frame closest to `now` that has newer data. None when all are done."""
        for frame in sorted(frames, key=lambda f: abs(f.ts - now)):
            source = self._source(frame)
            if source is None or self._drawn.get(frame.id) == source.name:
                continue
            self._drawn[frame.id] = source.name
            image = self._image(source, frame.ts)
            if image is None:
                continue
            self._draw(image, frame.id, source.name)
            if (self.tiles_dir / frame.id).is_dir():
                self.add_to(self.tiles_dir / frame.id, frame.id)
            return frame
        return None

    def _source(self, frame: Frame) -> Path | None:
        """The radar image or the model run that this frame should show."""
        if frame.kind != "hourly":
            return uk_radar_at(radar_files(radar_folder(self.data_dir)), frame.ts)
        run = latest_ukv_run(ukv_folder(self.data_dir))
        return run if run is not None and _hour(run, frame.ts) in UKV_HOURS else None

    def _image(self, source: Path, moment: datetime) -> RadarSubImage | None:
        if source.is_dir():
            return read_ukv_hour(source, _hour(source, moment))
        rain = uk_rain_from(source)
        return rain.at(moment) if rain is not None else None

    def _draw(self, image: RadarSubImage, frame_id: str, source: str) -> None:
        warped, transform, bounds = reproject_to_3857(image, UK_AREA, grid_m=_GRID_M)
        rgba = apply_rain_colormap(warped)
        self.layer_dir.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=self.layer_dir, prefix=".work-") as work:
            root = Path(work) / frame_id
            root.mkdir()
            for zoom in self.zoom_levels:
                write_zoom(rgba, transform, bounds, zoom, root, UK_AREA)
            (root / _SOURCE).write_text(source, encoding="utf-8")
            target = self.layer_dir / frame_id
            shutil.rmtree(target, ignore_errors=True)
            os.replace(root, target)

    # ---- adding to a frame ----

    def add_to(self, frame_dir: Path, frame_id: str) -> None:
        """Put this frame's UK tiles in `frame_dir`, in place of any earlier ones.

        Works on a folder that visitors are reading: each tile is replaced whole.
        """
        ours = self.layer_dir / frame_id
        if not ours.is_dir():
            return
        for zoom in self.zoom_levels:
            edge, within = tile_position(UK_AREA[2], UK_AREA[3], zoom)
            split = round(within * TILE_SIZE)
            old = {p for p in _tiles(frame_dir / str(zoom)) if int(p.parent.name) <= edge}
            for tile in _tiles(ours / str(zoom)):
                target = frame_dir / str(zoom) / tile.parent.name / tile.name
                old.discard(target)
                if int(tile.parent.name) < edge:
                    _link(tile, target)
                else:
                    _join(tile, target, split)
            for left in old:
                if int(left.parent.name) < edge:
                    left.unlink(missing_ok=True)
                else:
                    _join(None, left, split)

    def prune(self, keep_ids: set[str]) -> None:
        """Forget the frames that are no longer on the map."""
        if not self.layer_dir.is_dir():
            return
        for entry in self.layer_dir.iterdir():
            if entry.name not in keep_ids:
                shutil.rmtree(entry, ignore_errors=True)
        self._drawn = {k: v for k, v in self._drawn.items() if k in keep_ids}


def _hour(run: Path, moment: datetime) -> int:
    """How many hours after the start of the run; -1 for a moment in between two."""
    hours, rest = divmod(moment - ukv_started_at(run), timedelta(hours=1))
    return hours if not rest else -1


def _tiles(folder: Path) -> Iterator[Path]:
    return folder.glob("*/*.png")


def _link(tile: Path, target: Path) -> None:
    """The same file under a second name, so it takes no extra room on the disk."""
    target.parent.mkdir(parents=True, exist_ok=True)
    partial = target.with_name(f".{target.name}.part")
    partial.unlink(missing_ok=True)
    os.link(tile, partial)
    os.replace(partial, target)


def _join(uk: Path | None, target: Path, split: int) -> None:
    """The first `split` columns from the UK's tile, the others from what is there."""
    joined = np.zeros((TILE_SIZE, TILE_SIZE, 4), dtype=np.uint8)
    if target.is_file():
        joined[:, split:] = _read(target)[:, split:]
    if uk is not None:
        joined[:, :split] = _read(uk)[:, :split]
    if not joined[..., 3].any():
        target.unlink(missing_ok=True)
        return
    target.parent.mkdir(parents=True, exist_ok=True)
    partial = target.with_name(f".{target.name}.part")
    Image.fromarray(joined, mode="RGBA").save(partial, "PNG", compress_level=6)
    os.replace(partial, target)


def _read(tile: Path) -> np.ndarray:
    with Image.open(tile) as image:
        return np.asarray(image.convert("RGBA"))


__all__ = ["UkLayer"]
