"""The APNs bodies for a Live Activity: a new state, or its removal."""

from __future__ import annotations

from datetime import datetime

from openweer.live_activity.content import RainCard


def update_payload(card: RainCard, now: datetime) -> dict[str, object]:
    return {
        "aps": {
            "timestamp": int(now.timestamp()),
            "event": "update",
            "content-state": card.content_state(),
            "stale-date": int(card.stale_at.timestamp()),
        }
    }


def end_payload(now: datetime) -> dict[str, object]:
    """Ends the activity and takes it off the lock screen at once.

    Without `dismissal-date` iOS leaves the last words there for four more hours.
    """
    at = int(now.timestamp())
    return {"aps": {"timestamp": at, "event": "end", "dismissal-date": at}}


__all__ = ["end_payload", "update_payload"]
