"""The UK's tiles, next to those of the other map."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from pathlib import Path

import numpy as np
import pytest
from PIL import Image

from openweer.tiler.manifest import Frame, FrameKind
from openweer.tiler.uk_layer import UkLayer
from tests.metoffice.files import quarter, write_radar, write_run

AT = datetime(2026, 12, 31, 12, 0, tzinfo=UTC)
ZOOM = 6
# At zoom 6 the line at 2.4 degrees east runs through column 32, 109 pixels in.
EDGE, SPLIT = 32, 109


def _frame(moment: datetime, kind: FrameKind = "nowcast") -> Frame:
    return Frame(
        id=f"{moment:%Y%m%dT%H%MZ}", ts=moment, kind=kind, cadence_minutes=5, max_zoom=ZOOM
    )


@pytest.fixture
def layer(tmp_path: Path) -> UkLayer:
    return UkLayer(
        data_dir=tmp_path,
        tiles_dir=tmp_path / "tiles",
        layer_dir=tmp_path / "tiles_uk",
        zoom_levels=(ZOOM,),
    )


def _other_map(folder: Path) -> Path:
    """A frame with rain east of the line, and old UK rain west of it."""
    for column in (EDGE - 1, EDGE, EDGE + 1):
        tile = np.full((256, 256, 4), (9, 9, 9, 255), dtype=np.uint8)
        path = folder / str(ZOOM) / str(column) / "21.png"
        path.parent.mkdir(parents=True, exist_ok=True)
        Image.fromarray(tile, mode="RGBA").save(path)
    return folder


def _tile(folder: Path, column: int, row: int = 21) -> np.ndarray:
    return np.asarray(Image.open(folder / str(ZOOM) / str(column) / f"{row}.png"))


def test_lies_next_to_the_other_map(layer: UkLayer, tmp_path: Path) -> None:
    write_radar(tmp_path, AT, 5.0)
    frame = _frame(AT)
    live = _other_map(tmp_path / "tiles" / frame.id)
    assert layer.draw_next([frame], now=AT) == frame

    joined = _tile(live, EDGE)
    assert (joined[:, SPLIT:] == 9).sum() == 256 * (256 - SPLIT) * 3
    ours = joined[100, 20]
    assert ours[3] > 0
    assert tuple(ours[:3]) != (9, 9, 9)
    assert tuple(_tile(live, EDGE + 1)[0, 0, :3]) == (9, 9, 9)
    assert (live / str(ZOOM) / "30").is_dir()
    assert not list(live.rglob("*.part"))


def test_dry_weather_clears_the_old_rain(layer: UkLayer, tmp_path: Path) -> None:
    write_radar(tmp_path, AT, 0.0)
    frame = _frame(AT)
    live = _other_map(tmp_path / "tiles" / frame.id)
    layer.draw_next([frame], now=AT)
    assert not (live / str(ZOOM) / str(EDGE - 1) / "21.png").exists()
    joined = _tile(live, EDGE)
    assert not joined[:, :SPLIT, 3].any()
    assert joined[:, SPLIT:, 3].all()


def test_draws_each_frame_once_and_the_nearest_first(layer: UkLayer, tmp_path: Path) -> None:
    write_radar(tmp_path, AT, 5.0)
    frames = [_frame(AT + timedelta(minutes=m)) for m in (0, 15, 30)]
    now = AT + timedelta(minutes=16)

    def draw_all(layer: UkLayer) -> list[Frame]:
        drawn = []
        while (frame := layer.draw_next(frames, now=now)) is not None:
            drawn.append(frame)
        return drawn

    assert draw_all(layer) == [frames[1], frames[2], frames[0]]
    # After a restart it knows what is there; a new image changes what comes after it.
    again = UkLayer(tmp_path, layer.tiles_dir, layer.layer_dir, (ZOOM,))
    assert draw_all(again) == []
    write_radar(tmp_path, quarter(AT, 1), 5.0)
    assert draw_all(again) == [frames[1], frames[2]]

    again.prune({frames[2].id})
    assert [p.name for p in layer.layer_dir.iterdir()] == [frames[2].id]


def test_the_hours_come_from_the_model(layer: UkLayer, tmp_path: Path) -> None:
    write_run(tmp_path, AT - timedelta(hours=3), {8: 5.0})
    wet, beyond = _frame(AT + timedelta(hours=5), "hourly"), _frame(quarter(AT, 21), "hourly")
    unreadable = _frame(AT + timedelta(hours=6), "hourly")
    assert layer.draw_next([wet, beyond, unreadable], now=AT) == wet
    assert layer.draw_next([wet, beyond, unreadable], now=AT) is None
    target = tmp_path / "staging"
    layer.add_to(target, wet.id)
    assert list(target.rglob("*.png"))
    layer.add_to(target, "20000101T0000Z")  # never drawn: nothing happens
