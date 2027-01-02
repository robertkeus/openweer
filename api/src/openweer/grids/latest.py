"""The newest file of each weather service that can be used right now."""

from __future__ import annotations

from pathlib import Path

from openweer.dwd.icon import icon_folder, icon_runs
from openweer.grids.store import HARMONIE, ICON, KNMI_NOWCAST, UKV, Kind, newest
from openweer.ingest.storage import IngestStorage
from openweer.knmi.datasets import DatasetKey, get_dataset
from openweer.metoffice.ukv import ukv_folder, ukv_runs


def latest_nowcast(storage: IngestStorage) -> Path | None:
    return _latest(storage, "radar_forecast", KNMI_NOWCAST)


def latest_harmonie(storage: IngestStorage) -> Path | None:
    return _latest(storage, "harmonie", HARMONIE)


def latest_icon(data_dir: Path) -> Path | None:
    return newest(ICON, icon_runs(icon_folder(data_dir)))


def latest_ukv(data_dir: Path) -> Path | None:
    return newest(UKV, ukv_runs(ukv_folder(data_dir)))


def _latest(storage: IngestStorage, dataset_key: DatasetKey, kind: Kind) -> Path | None:
    """The file in the manifest, or the one before it while that is being prepared."""
    dataset = get_dataset(dataset_key)
    manifest = storage.read_manifest(dataset)
    if manifest is None:
        return None
    path = storage.raw_path(dataset, manifest.filename)
    if not path.exists():
        return None
    same_kind = path.parent.glob(f"*{path.suffix}")
    return newest(kind, sorted(other for other in same_kind if other.name <= path.name))


__all__ = ["latest_harmonie", "latest_icon", "latest_nowcast", "latest_ukv"]
