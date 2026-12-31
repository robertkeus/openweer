"""The request that goes to Apple for a Live Activity."""

from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import pytest
from aioapns import PushType
from aioapns.common import NotificationRequest, NotificationResult

from openweer.devices.apns import APNsClient, APNsConfig, Delivery
from openweer.live_activity.payload import end_payload, update_payload
from tests.live_activity.test_content import at, card

TOKEN = "ab" * 80


@dataclass
class FakeAioapns:
    status: str = "200"
    reason: str | None = None
    error: Exception | None = None
    requests: list[NotificationRequest] = field(default_factory=list)

    async def send_notification(self, request: NotificationRequest) -> NotificationResult:
        self.requests.append(request)
        if self.error is not None:
            raise self.error
        return NotificationResult(request.notification_id, self.status, self.reason)


def client(monkeypatch: pytest.MonkeyPatch, fake: FakeAioapns) -> APNsClient:
    monkeypatch.setattr(APNsClient, "_build_client", lambda _self, _config: fake)
    return APNsClient(APNsConfig("nl.openweer.app", "key", "team", Path("unused"), False))


async def test_update_goes_to_the_live_activity_topic(monkeypatch: pytest.MonkeyPatch) -> None:
    fake = FakeAioapns()
    payload: dict[str, Any] = update_payload(card([1, 0]), at(0))
    sent = await client(monkeypatch, fake).send_live_activity(TOKEN, payload, urgent=False)
    assert sent is Delivery.SENT
    (request,) = fake.requests
    assert request.apns_topic == "nl.openweer.app.push-type.liveactivity"
    assert request.push_type is PushType.LIVEACTIVITY
    assert (request.priority, request.time_to_live) == (5, 600)
    assert request.message == payload


async def test_a_removal_waits_for_a_phone_that_is_off(monkeypatch: pytest.MonkeyPatch) -> None:
    fake = FakeAioapns()
    await client(monkeypatch, fake).send_live_activity(TOKEN, end_payload(at(0)), urgent=True)
    assert (fake.requests[0].priority, fake.requests[0].time_to_live) == (10, 12 * 3600)


@pytest.mark.parametrize(
    ("fake", "expected"),
    [
        (FakeAioapns("410", "Unregistered"), Delivery.GONE),
        (FakeAioapns("410", "ExpiredToken"), Delivery.GONE),
        (FakeAioapns("400", "BadDeviceToken"), Delivery.GONE),
        (FakeAioapns("429", "TooManyRequests"), Delivery.FAILED),
        (FakeAioapns(error=ConnectionError("down")), Delivery.FAILED),
    ],
)
async def test_what_a_refusal_means(
    monkeypatch: pytest.MonkeyPatch, fake: FakeAioapns, expected: Delivery
) -> None:
    push = client(monkeypatch, fake).send_live_activity(TOKEN, end_payload(at(0)), urgent=True)
    assert await push is expected


async def test_without_a_key_nothing_is_sent() -> None:
    push = APNsClient(None).send_live_activity(TOKEN, end_payload(at(0)), urgent=True)
    assert await push is Delivery.FAILED
