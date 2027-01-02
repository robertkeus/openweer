"""Shared dependency injection for the FastAPI routes.

Boundary types, settings, and storage are constructed once at app start and
reused across requests. Routes consume them through `Depends(get_*)`.
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

from fastapi import Request

from openweer.devices.repository import DeviceRepository
from openweer.events.repository import EventRepository
from openweer.ingest.storage import IngestStorage
from openweer.live_activity.repository import LiveActivityRepository
from openweer.settings import Settings, get_settings
from openweer.tiler.manifest import ManifestStore


@dataclass(slots=True, frozen=True)
class AppState:
    """Process-wide handles attached to `app.state.openweer`."""

    settings: Settings
    ingest: IngestStorage
    frames_manifest: ManifestStore
    devices: DeviceRepository
    events: EventRepository
    live_activities: LiveActivityRepository

    @classmethod
    def build(cls, settings: Settings) -> AppState:
        data_dir: Path = settings.data_dir
        ingest = IngestStorage(data_dir)
        frames_manifest = ManifestStore(data_dir / "manifests" / "frames.json")
        devices = DeviceRepository.open(data_dir / "devices.db")
        events = EventRepository.open(data_dir / "events.db")
        return cls(
            settings=settings,
            ingest=ingest,
            frames_manifest=frames_manifest,
            devices=devices,
            events=events,
            live_activities=LiveActivityRepository.open(data_dir / "live_activities.db"),
        )


def get_state(request: Request) -> AppState:
    state: AppState = request.app.state.openweer
    return state


def get_settings_dep() -> Settings:
    return get_settings()
