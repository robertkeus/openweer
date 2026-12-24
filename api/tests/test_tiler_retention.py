"""Tile retention: disk usage must stay bounded, whatever the feed does.

Regression for the December 2026 outage: frames left the manifest but their tile
directories stayed on disk, until it was full and ingestion stopped.
"""

from __future__ import annotations

import asyncio
from datetime import UTC, datetime, timedelta
from pathlib import Path

import pytest

from openweer.ingest.storage import IngestStorage
from openweer.tiler.manifest import Frame, FrameKind, ManifestStore
from openweer.tiler.pipeline import RadarTilePipeline
from openweer.tiler.worker import TilerWorker

NOW = datetime(2026, 12, 24, 9, 0, tzinfo=UTC)


def _pipeline(tmp_path: Path) -> RadarTilePipeline:
    return RadarTilePipeline(
        tiles_dir=tmp_path / "tiles",
        staging_dir=tmp_path / "tiles_staging",
        manifest=ManifestStore(tmp_path / "manifests" / "frames.json"),
    )


def _add(pipeline: RadarTilePipeline, minutes: int, kind: FrameKind) -> str:
    ts = NOW + timedelta(minutes=minutes)
    frame = Frame(id=ts.strftime("%Y%m%dT%H%MZ"), ts=ts, kind=kind, cadence_minutes=5, max_zoom=10)
    tile = pipeline.tiles_dir / frame.id / "6" / "32" / "21.png"
    tile.parent.mkdir(parents=True, exist_ok=True)
    tile.write_bytes(b"png")
    pipeline.manifest.upsert([frame])
    return frame.id


def _on_disk(pipeline: RadarTilePipeline) -> set[str]:
    return {p.name for p in pipeline.tiles_dir.iterdir()}


def test_pruned_frames_leave_the_disk_too(tmp_path: Path) -> None:
    pipeline = _pipeline(tmp_path)
    ids = [_add(pipeline, m, "observed") for m in range(-25, 1, 5)]

    removed = pipeline.prune(observed_keep=2, now=NOW)

    assert removed == 4
    assert _on_disk(pipeline) == set(ids[-2:])
    assert {f.id for f in pipeline.manifest.read().frames} == set(ids[-2:])


def test_forecast_frames_from_a_gap_in_the_feed_expire(tmp_path: Path) -> None:
    pipeline = _pipeline(tmp_path)
    _add(pipeline, -60 * 24 * 30, "nowcast")
    _add(pipeline, -60 * 5, "hourly")
    live = {
        _add(pipeline, 0, "observed"),
        _add(pipeline, 5, "nowcast"),
        _add(pipeline, 180, "hourly"),
    }

    pipeline.prune(observed_keep=12, now=NOW)

    assert _on_disk(pipeline) == live


def test_weeks_old_observations_do_not_pad_the_slider_after_an_outage(tmp_path: Path) -> None:
    pipeline = _pipeline(tmp_path)
    for days in (27, 26, 20):
        _add(pipeline, -days * 24 * 60, "observed")
    fresh = {_add(pipeline, m, "observed") for m in (-10, -5, 0)}

    pipeline.prune(observed_keep=12, now=NOW)

    assert {f.id for f in pipeline.manifest.read().frames} == fresh
    assert _on_disk(pipeline) == fresh


def test_orphans_from_before_the_fix_are_removed(tmp_path: Path) -> None:
    pipeline = _pipeline(tmp_path)
    live = _add(pipeline, 0, "observed")
    (pipeline.tiles_dir / "20260602T1615Z" / "6").mkdir(parents=True)
    (pipeline.tiles_dir / "not-a-frame").mkdir()

    assert pipeline.prune(observed_keep=12, now=NOW) == 1
    assert _on_disk(pipeline) == {live, "not-a-frame"}


def test_unreadable_manifest_never_wipes_tiles(tmp_path: Path) -> None:
    pipeline = _pipeline(tmp_path)
    live = _add(pipeline, 0, "observed")
    pipeline.manifest.path.write_text("{broken", encoding="utf-8")

    assert pipeline.prune(observed_keep=12, now=NOW) == 0
    assert _on_disk(pipeline) == {live}


def test_full_disk_frees_tiles_before_writing_the_manifest(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    pipeline = _pipeline(tmp_path)
    for m in range(-25, 1, 5):
        _add(pipeline, m, "observed")

    def no_space(*_: object) -> None:
        raise OSError(28, "No space left on device")

    monkeypatch.setattr(ManifestStore, "write", no_space)
    with pytest.raises(OSError, match="No space"):
        pipeline.prune(observed_keep=2, now=NOW)
    assert len(_on_disk(pipeline)) == 2


def test_disk_usage_stays_bounded_over_a_week(tmp_path: Path) -> None:
    pipeline = _pipeline(tmp_path)
    for step in range(0, 7 * 288, 24):
        now = NOW + timedelta(minutes=5 * step)
        for m in range(0, 30, 5):
            _add(pipeline, 5 * step + m, "observed" if m == 0 else "nowcast")
        pipeline.prune(observed_keep=12, now=now)
    assert len(_on_disk(pipeline)) == len(pipeline.manifest.read().frames) <= 24


async def test_worker_prunes_at_boot_and_survives_a_failing_prune(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    pipeline = _pipeline(tmp_path)
    _add(pipeline, 0, "observed")
    leftover = pipeline.staging_dir / "20261201T1100Z-abc"
    leftover.mkdir(parents=True)
    worker = TilerWorker(
        ingest_storage=IngestStorage(tmp_path),
        pipeline=pipeline,
        datasets=(),
        poll_interval_s=0.001,
    )

    def broken(*_: object, **__: object) -> int:
        raise OSError(28, "No space left on device")

    monkeypatch.setattr(RadarTilePipeline, "prune", broken)
    task = asyncio.create_task(worker.run())
    await asyncio.sleep(0.02)
    assert not task.done()
    task.cancel()
    assert not leftover.exists()
