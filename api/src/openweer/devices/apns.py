"""APNs push sender (JWT auth + HTTP/2).

Wraps `aioapns` so the rest of the codebase doesn't depend on its API.
Failures are classified into:
  - `Unregistered` / `BadDeviceToken` → the device row is deleted so we
    stop spamming a dead token.
  - everything else → logged and swallowed so a single bad push doesn't
    take down the loop.

If APNs config is missing the client is a no-op stub: lets the rest of
the system run in dev without an Apple Developer account.
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import Enum
from pathlib import Path
from typing import Protocol

from openweer._logging import get_logger
from openweer.devices.evaluator import Alert

log = get_logger(__name__)

# Tokens APNs reports as terminal. We delete the row when we see one.
TERMINAL_REASONS: frozenset[str] = frozenset(
    {
        "BadDeviceToken",
        "Unregistered",
        "ExpiredToken",
        "DeviceTokenNotForTopic",
    }
)


# What Apple answers once the app is off the phone. The other reasons can also
# mean that our own settings are wrong.
_APP_GONE_REASONS: frozenset[str] = frozenset({"Unregistered", "ExpiredToken"})

# How long APNs keeps trying a phone that is off. The next radar image replaces
# an update; a removal stays right until iOS would have cleared it away itself.
_UPDATE_TTL_S = 10 * 60
_END_TTL_S = 12 * 60 * 60


class Delivery(Enum):
    """What became of a push to a Live Activity, or of a silent one."""

    SENT = "sent"
    GONE = "gone"  # the token will never work again
    FAILED = "failed"  # worth another try


class DeviceRowDeleter(Protocol):
    async def delete_device(self, device_id: str) -> bool: ...


@dataclass(slots=True, frozen=True)
class APNsConfig:
    bundle_id: str
    key_id: str
    team_id: str
    private_key_path: Path
    use_sandbox: bool


class APNsClient:
    """Sends payloads built from `Alert`s. Subclassed for tests."""

    def __init__(self, config: APNsConfig | None) -> None:
        self._config = config
        self._client = self._build_client(config) if config is not None else None

    @property
    def configured(self) -> bool:
        return self._client is not None

    def _build_client(self, config: APNsConfig) -> object:
        # aioapns 4.x passes `key=` straight into PyJWT, which expects the
        # PEM contents — not a path. Read the .p8 once at boot and hand
        # the string in.
        from aioapns import APNs

        pem = config.private_key_path.read_text(encoding="utf-8")
        return APNs(
            key=pem,
            key_id=config.key_id,
            team_id=config.team_id,
            topic=config.bundle_id,
            use_sandbox=config.use_sandbox,
        )

    async def send(self, alert: Alert, *, on_terminal: DeviceRowDeleter) -> bool:
        """Send one push. Returns True on success, False otherwise."""
        if self._client is None:
            log.info(
                "devices.apns.skipped_no_config",
                device_id=_redact(alert.device_id),
                favorite_id=alert.favorite.favorite_id,
            )
            return False
        payload = build_payload(alert)
        try:
            response = await self._send_with_aioapns(alert.device_id, payload)
        except Exception:
            log.exception(
                "devices.apns.send_failed",
                device_id=_redact(alert.device_id),
                favorite_id=alert.favorite.favorite_id,
            )
            return False
        is_successful = bool(getattr(response, "is_successful", False))
        description = str(getattr(response, "description", "") or "")
        if is_successful:
            return True
        if description in TERMINAL_REASONS:
            log.warning(
                "devices.apns.terminal_token",
                device_id=_redact(alert.device_id),
                reason=description,
            )
            await on_terminal.delete_device(alert.device_id)
            return False
        log.warning(
            "devices.apns.transient_failure",
            device_id=_redact(alert.device_id),
            reason=description,
        )
        return False

    async def send_live_activity(
        self, token: str, payload: dict[str, object], *, urgent: bool
    ) -> Delivery:
        """Push a new state to one Live Activity, or its end."""
        if self._client is None or self._config is None:
            return Delivery.FAILED
        from aioapns import NotificationRequest, PushType

        ends = _is_end(payload)
        request = NotificationRequest(
            device_token=token,
            message=payload,
            time_to_live=_END_TTL_S if ends else _UPDATE_TTL_S,
            priority=10 if urgent else 5,
            push_type=PushType.LIVEACTIVITY,
            apns_topic=f"{self._config.bundle_id}.push-type.liveactivity",
        )
        try:
            response = await self._request(request)
        except Exception:
            log.exception("live_activity.apns.send_failed", token=_redact(token))
            return Delivery.FAILED
        if getattr(response, "is_successful", False):
            return Delivery.SENT
        reason = str(getattr(response, "description", "") or "")
        gone = reason in TERMINAL_REASONS
        log.info("live_activity.apns.refused", token=_redact(token), reason=reason, gone=gone)
        return Delivery.GONE if gone else Delivery.FAILED

    async def probe(self, token: str) -> Delivery:
        """Send a push that shows nothing, to hear whether the app is still there."""
        if self._client is None:
            return Delivery.FAILED
        from aioapns import NotificationRequest, PushType

        request = NotificationRequest(
            device_token=token,
            message={"aps": {"content-available": 1}},
            time_to_live=0,
            priority=5,
            push_type=PushType.BACKGROUND,
        )
        try:
            response = await self._request(request)
        except Exception:
            log.exception("devices.apns.probe_failed", device_id=_redact(token))
            return Delivery.FAILED
        if getattr(response, "is_successful", False):
            return Delivery.SENT
        reason = str(getattr(response, "description", "") or "")
        log.info("devices.apns.probe_refused", device_id=_redact(token), reason=reason)
        return Delivery.GONE if reason in _APP_GONE_REASONS else Delivery.FAILED

    async def _send_with_aioapns(self, token: str, payload: dict[str, object]) -> object:
        from aioapns import NotificationRequest

        return await self._request(NotificationRequest(device_token=token, message=payload))

    async def _request(self, request: object) -> object:
        client = self._client
        assert client is not None  # checked by caller
        send: object = client.send_notification  # type: ignore[attr-defined]
        return await send(request)  # type: ignore[operator]


# APNs resolves `loc-key`/`title-loc-key` against the iOS *system* language,
# which can diverge from the user's in-app language picker. We persist the
# in-app choice in `device.language` at registration time, so localize the
# strings server-side and send literal `title`/`body` — that's the only way
# to honour the user's explicit preference.

_TITLE: dict[str, str] = {
    "nl": "Regen in aantocht",
    "en": "Rain incoming",
}

_INTENSITY_LABEL: dict[str, dict[str, str]] = {
    "nl": {"light": "lichte", "moderate": "matige", "heavy": "zware"},
    "en": {"light": "light", "moderate": "moderate", "heavy": "heavy"},
}

_BODY_TEMPLATE: dict[str, str] = {
    "nl": "Bij {label} start over {lead} min {intensity} regen.",
    "en": "At {label}, {intensity} rain starts in {lead} min.",
}


def build_payload(alert: Alert) -> dict[str, object]:
    """Build the APNs JSON body for a rain alert (pre-localized)."""
    lang = alert.language if alert.language in _TITLE else "nl"
    title = _TITLE[lang]
    body = _BODY_TEMPLATE[lang].format(
        label=alert.favorite.label,
        lead=alert.lead_minutes,
        intensity=_INTENSITY_LABEL[lang][alert.intensity],
    )
    return {
        "aps": {
            "alert": {
                "title": title,
                "body": body,
            },
            "sound": "default",
            "interruption-level": "time-sensitive",
            "thread-id": f"rain-{alert.favorite.favorite_id}",
        },
        "favorite_id": alert.favorite.favorite_id,
        "lead_minutes": alert.lead_minutes,
        "intensity": alert.intensity,
        "mm_per_h": round(alert.mm_per_h, 2),
    }


def _is_end(payload: dict[str, object]) -> bool:
    aps = payload.get("aps")
    return isinstance(aps, dict) and aps.get("event") == "end"


def _redact(token: str) -> str:
    """Show only the trailing 6 chars so log lines stay greppable but tokens stay private."""
    return f"…{token[-6:]}" if len(token) > 6 else "…"


__all__ = ["APNsClient", "APNsConfig", "Delivery", "DeviceRowDeleter", "build_payload"]
