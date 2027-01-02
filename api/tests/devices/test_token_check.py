"""Tokens of deleted apps go, and nobody else's."""

from __future__ import annotations

from collections.abc import AsyncIterator
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta
from pathlib import Path
from types import SimpleNamespace
from typing import Any

import pytest

from openweer.devices.apns import APNsClient, Delivery
from openweer.devices.models import FavoriteIn
from openweer.devices.repository import DeviceRepository
from openweer.devices.token_check import TokenCheckLoop

TOKEN = "a" * 64
LATER = datetime.now(UTC) + timedelta(days=8)


@dataclass
class FakeApns:
    answer: Delivery = Delivery.SENT
    configured: bool = True
    asked: list[str] = field(default_factory=list)

    async def probe(self, token: str) -> Delivery:
        self.asked.append(token)
        return self.answer


@pytest.fixture
async def repo(tmp_path: Path) -> AsyncIterator[DeviceRepository]:
    r = DeviceRepository.open(tmp_path / "devices.db")
    await r.upsert_device(device_id=TOKEN, platform="ios", language="nl", app_version=None)
    yield r
    r.close()


def _loop(repo: DeviceRepository, apns: FakeApns) -> TokenCheckLoop:
    return TokenCheckLoop(repository=repo, apns=apns)  # type: ignore[arg-type]


async def test_removes_the_phone_and_its_favorites_when_the_app_is_gone(
    repo: DeviceRepository,
) -> None:
    await repo.replace_favorites(
        device_id=TOKEN, favorites=[FavoriteIn(label="Home", latitude=52.37, longitude=4.89)]
    )
    assert await _loop(repo, FakeApns(Delivery.GONE)).check(LATER) == 1
    assert await repo.get_device(TOKEN) is None
    assert await repo.list_favorites(TOKEN) == []


async def test_leaves_a_phone_alone_that_opened_the_app_this_week(repo: DeviceRepository) -> None:
    apns = FakeApns(Delivery.GONE)
    assert await _loop(repo, apns).check(datetime.now(UTC) + timedelta(days=6)) == 0
    assert apns.asked == []


async def test_asks_once_a_week_while_the_app_is_still_there(repo: DeviceRepository) -> None:
    apns = FakeApns()
    loop = _loop(repo, apns)
    await loop.check(LATER)
    await loop.check(LATER + timedelta(days=1))
    assert apns.asked == [TOKEN]
    await loop.check(LATER + timedelta(days=8))
    assert apns.asked == [TOKEN, TOKEN]
    assert await repo.get_device(TOKEN) is not None


async def test_keeps_the_phone_and_asks_again_when_apple_does_not_answer(
    repo: DeviceRepository,
) -> None:
    apns = FakeApns(Delivery.FAILED)
    loop = _loop(repo, apns)
    await loop.check(LATER)
    await loop.check(LATER + timedelta(days=1))
    assert apns.asked == [TOKEN, TOKEN]
    assert await repo.get_device(TOKEN) is not None


async def test_does_nothing_without_apns(repo: DeviceRepository) -> None:
    apns = FakeApns(Delivery.GONE, configured=False)
    assert await _loop(repo, apns).check(LATER) == 0
    assert apns.asked == []


@pytest.mark.parametrize(
    ("ok", "reason", "expected"),
    [
        (True, "", Delivery.SENT),
        (False, "Unregistered", Delivery.GONE),
        # Our own mistake in the settings must never empty the database.
        (False, "BadDeviceToken", Delivery.FAILED),
        (False, "DeviceTokenNotForTopic", Delivery.FAILED),
        (False, "InternalServerError", Delivery.FAILED),
    ],
)
async def test_probe_is_silent_and_only_believes_that_the_app_is_gone(
    monkeypatch: pytest.MonkeyPatch, ok: bool, reason: str, expected: Delivery
) -> None:
    client = APNsClient(config=None)
    sent: list[Any] = []

    async def request(push: object) -> object:
        sent.append(push)
        return SimpleNamespace(is_successful=ok, description=reason)

    monkeypatch.setattr(client, "_client", object())
    monkeypatch.setattr(client, "_request", request)
    assert await client.probe(TOKEN) is expected
    assert sent[0].message == {"aps": {"content-available": 1}}
    assert (sent[0].push_type.value, sent[0].priority) == ("background", 5)


async def test_probe_survives_a_broken_connection(monkeypatch: pytest.MonkeyPatch) -> None:
    client = APNsClient(config=None)

    async def request(_push: object) -> object:
        raise ConnectionError

    monkeypatch.setattr(client, "_client", object())
    monkeypatch.setattr(client, "_request", request)
    assert await client.probe(TOKEN) is Delivery.FAILED
