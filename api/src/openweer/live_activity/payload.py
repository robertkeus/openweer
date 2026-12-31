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
    Without `content-state` it throws the whole push away, although Apple has
    accepted it. Nobody gets to see that state, so it is an empty, dry one.
    """
    at = now.replace(microsecond=0)
    dry = RainCard(intensities=(), starts_at=None, stops_at=None, analysis_at=at, covered_until=at)
    return {
        "aps": {
            "timestamp": int(at.timestamp()),
            "event": "end",
            "content-state": dry.content_state(),
            "dismissal-date": int(at.timestamp()),
        }
    }


__all__ = ["end_payload", "update_payload"]
