"""LiveActivityLoop._tick with a stubbed radar and APNs."""

from __future__ import annotations

from collections.abc import Iterator
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from pathlib import Path

import pytest

from openweer.devices.apns import Delivery
from openweer.ingest.storage import IngestStorage, ManifestEntry
from openweer.knmi.datasets import get_dataset
from openweer.live_activity import repository as repository_module
from openweer.live_activity import worker
from openweer.live_activity.repository import LiveActivityRepository
from openweer.live_activity.worker import MAX_AGE, LiveActivityLoop
from tests.live_activity.test_content import at, nowcast

TOKEN = "ab" * 80
SHOWER = [0.0, 0.0, 2.0, 2.0, 0.0]


@dataclass
class FakeApns:
    answer: Delivery = Delivery.SENT
    sent: list[tuple[str, str, bool]] = field(default_factory=list)

    async def send_live_activity(
        self, token: str, payload: dict[str, dict[str, object]], *, urgent: bool
    ) -> Delivery:
        self.sent.append((token, str(payload["aps"]["event"]), urgent))
        return self.answer

    @property
    def events(self) -> list[tuple[str, bool]]:
        return [(event, urgent) for _, event, urgent in self.sent]


@dataclass
class Radar:
    values: list[float]
    analysis_shift: timedelta = timedelta()
    broken: bool = False


@dataclass
class Setup:
    loop: LiveActivityLoop
    repo: LiveActivityRepository
    apns: FakeApns
    radar: Radar

    async def add(self, token: str = TOKEN, when: datetime | None = None) -> None:
        await self.repo.save(token=token, latitude=52.37, longitude=4.89, now=when or at(0))


@pytest.fixture
def setup(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[Setup]:
    storage = IngestStorage(tmp_path)
    dataset = get_dataset("radar_forecast")
    raw = storage.raw_path(dataset, "radar.h5")
    raw.parent.mkdir(parents=True, exist_ok=True)
    raw.write_bytes(b"")
    storage.write_manifest(
        dataset,
        ManifestEntry(
            dataset_name=dataset.name,
            dataset_version=dataset.version,
            filename="radar.h5",
            bytes_written=0,
        ),
    )
    radar = Radar(values=SHOWER)

    def sample(
        _path: Path, points: list[tuple[float, float]], *, data_dir: Path
    ) -> list[object]:
        if radar.broken:
            raise ValueError("unreadable")
        n = nowcast(radar.values)
        shift = radar.analysis_shift
        return [
            type(n)(lat=lat, lon=lon, analysis_at=n.analysis_at + shift, samples=n.samples)
            for lat, lon in points
        ]

    monkeypatch.setattr(worker, "sample_rain_nowcasts", sample)
    repo = LiveActivityRepository.open(tmp_path / "live_activities.db")
    apns = FakeApns()
    loop = LiveActivityLoop(repository=repo, apns=apns, storage=storage)  # type: ignore[arg-type]
    yield Setup(loop, repo, apns, radar)
    repo.close()


async def test_updates_once_per_radar_image(setup: Setup) -> None:
    await setup.add()
    await setup.loop._tick(at(1))
    await setup.loop._tick(at(2))
    assert setup.apns.events == [("update", False)]
    setup.radar.analysis_shift = timedelta(minutes=5)
    await setup.loop._tick(at(3))
    assert setup.apns.events[1:] == [("update", False)]


async def test_new_words_are_urgent(setup: Setup) -> None:
    await setup.add()
    await setup.loop._tick(at(1))
    setup.radar.values = [0, 0, 2, 2, 2, 0]
    await setup.loop._tick(at(2))
    assert setup.apns.events[1:] == [("update", True)]


async def test_removes_the_activity_when_the_shower_is_over(setup: Setup) -> None:
    """The report that started this: "Regen tot 15:55" was still there at 20:42."""
    await setup.add()
    await setup.loop._tick(at(11))
    await setup.loop._tick(at(20))
    assert setup.apns.events[-1] == ("end", True)
    assert await setup.repo.list_all() == []
    sent = len(setup.apns.sent)
    await setup.loop._tick(at(21))
    assert len(setup.apns.sent) == sent


async def test_tries_a_failed_removal_again(setup: Setup) -> None:
    await setup.add()
    setup.radar.values = [0]
    setup.apns.answer = Delivery.FAILED
    await setup.loop._tick(at(1))
    assert len(await setup.repo.list_all()) == 1
    setup.apns.answer = Delivery.SENT
    await setup.loop._tick(at(2))
    assert await setup.repo.list_all() == []


async def test_tries_a_failed_update_again(setup: Setup) -> None:
    await setup.add()
    setup.apns.answer = Delivery.FAILED
    await setup.loop._tick(at(1))
    await setup.loop._tick(at(2))
    assert len(setup.apns.sent) == 2


async def test_forgets_a_token_that_no_longer_works(setup: Setup) -> None:
    await setup.add()
    setup.apns.answer = Delivery.GONE
    await setup.loop._tick(at(1))
    assert await setup.repo.list_all() == []


async def test_removes_before_ios_freezes_the_activity(setup: Setup) -> None:
    await setup.add(when=at(0) - MAX_AGE)
    setup.radar.broken = True  # the age limit needs no radar
    await setup.loop._tick(at(0))
    assert setup.apns.events == [("end", True)]
    assert await setup.repo.list_all() == []


async def test_an_unreadable_radar_image_changes_nothing(setup: Setup) -> None:
    await setup.add()
    setup.radar.broken = True
    await setup.loop._tick(at(1))
    assert setup.apns.sent == []
    assert len(await setup.repo.list_all()) == 1


async def test_moving_sends_the_new_place_and_keeps_the_age(setup: Setup) -> None:
    await setup.add()
    await setup.loop._tick(at(1))
    await setup.repo.save(token=TOKEN, latitude=51.92, longitude=4.48, now=at(30))
    (activity,) = await setup.repo.list_all()
    assert (activity.latitude, activity.words, activity.created_at) == (51.92, None, at(0))


async def test_there_is_a_ceiling(setup: Setup, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(repository_module, "MAX_LIVE_ACTIVITIES", 1)
    await setup.add()
    assert not await setup.repo.save(token="cd" * 80, latitude=52, longitude=5)
    assert await setup.repo.save(token=TOKEN, latitude=52, longitude=5)
