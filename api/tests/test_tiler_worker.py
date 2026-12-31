"""When the tiler draws a dataset again."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from pathlib import Path

import pytest

from openweer.dwd.icon import ICON_HOURS, icon_folder
from openweer.ingest.storage import ManifestEntry
from openweer.knmi.datasets import get_dataset
from openweer.tiler.manifest import Frame
from openweer.tiler.pipeline import RadarTilePipeline
from openweer.tiler.worker import TilerWorker, build_default_worker
from tests.dwd.icon import write_run

RUN = datetime(2026, 12, 31, 9, tzinfo=UTC)
TOTALS = dict.fromkeys(ICON_HOURS, 0.0)


@pytest.fixture
def rendered(monkeypatch: pytest.MonkeyPatch) -> list[str]:
    names: list[str] = []

    def render_file(self: RadarTilePipeline, path: Path) -> list[Frame]:
        names.append(path.name)
        return []

    monkeypatch.setattr(RadarTilePipeline, "render_file", render_file)
    return names


def _worker(tmp_path: Path) -> TilerWorker:
    worker = build_default_worker(tmp_path)
    storage = worker.ingest_storage
    for key, filename in (("harmonie", "harmonie.tar"), ("radar_forecast", "radar.h5")):
        dataset = get_dataset(key)
        storage.raw_path(dataset, filename).parent.mkdir(parents=True, exist_ok=True)
        storage.raw_path(dataset, filename).write_bytes(b"file")
        entry = ManifestEntry(
            dataset_name=dataset.name,
            dataset_version=dataset.version,
            filename=filename,
            bytes_written=4,
        )
        storage.write_manifest(dataset, entry)
    return worker


def test_a_new_german_forecast_draws_only_the_hours_again(
    tmp_path: Path, rendered: list[str]
) -> None:
    worker = _worker(tmp_path)

    def poll() -> list[str]:
        rendered.clear()
        for dataset in worker.datasets:
            worker._maybe_render(dataset)
        return list(rendered)

    assert poll() == ["radar.h5", "harmonie.tar"]
    assert poll() == []
    write_run(icon_folder(tmp_path), RUN, TOTALS)
    assert poll() == ["harmonie.tar"]
    assert poll() == []
    write_run(icon_folder(tmp_path), RUN + timedelta(hours=3), TOTALS)
    assert poll() == ["harmonie.tar"]
