"""What a rain Live Activity should show, worked out from a nowcast.

The server's twin of `RainActivityPlan` and `RainActivityStory.staleAt` in the
iOS app: both must judge the same radar image the same way, or the activity
would jump between two answers whenever the app is opened.
"""

from __future__ import annotations

import math
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta

from openweer.forecast.rain_2h import RainNowcast

RAIN_MM_PER_H = 0.1
HORIZON_MINUTES = 120
_STEP = timedelta(minutes=5)
_MAX_SAMPLES = 25
_MAX_MM_PER_H = 50.0
# ActivityKit decodes dates with Swift's default: seconds since 2001, not 1970.
_SWIFT_EPOCH = datetime(2001, 1, 1, tzinfo=UTC)


@dataclass(frozen=True, slots=True)
class RainCard:
    """One state of the Live Activity."""

    intensities: tuple[float, ...]
    starts_at: datetime | None
    stops_at: datetime | None
    analysis_at: datetime
    covered_until: datetime

    @property
    def rain_ahead(self) -> bool:
        return self.starts_at is not None

    @property
    def stale_at(self) -> datetime:
        """When the words stop being true; iOS draws the activity once more then."""
        return self.stops_at or self.covered_until

    def words(self, now: datetime) -> str:
        """Changes only when the headline does. While it rains, the start doesn't matter."""
        if self.starts_at is None:
            return "dry"
        start = "now" if self.starts_at <= now else self.starts_at.isoformat()
        return f"{start}/{self.stops_at.isoformat() if self.stops_at else 'on'}"

    def content_state(self) -> dict[str, object]:
        """`RainActivityAttributes.ContentState`, as Swift's JSONDecoder reads it."""
        return {
            "intensities": list(self.intensities),
            "startsAt": _swift_date(self.starts_at),
            "stopsAt": _swift_date(self.stops_at),
            "analysisAt": _swift_date(self.analysis_at),
        }


def rain_card(nowcast: RainNowcast, now: datetime) -> RainCard:
    """The next two hours, without the samples whose five minutes have passed."""
    ahead = [
        s
        for s in nowcast.samples
        if 0 <= s.minutes_ahead <= HORIZON_MINUTES and s.valid_at + _STEP > now
    ]
    starts_at = next((s.valid_at for s in ahead if s.mm_per_h >= RAIN_MM_PER_H), None)
    stops_at = None
    if starts_at is not None:
        stops_at = next(
            (s.valid_at for s in ahead if s.valid_at > starts_at and s.mm_per_h < RAIN_MM_PER_H),
            None,
        )
    return RainCard(
        intensities=tuple(_shorten(s.mm_per_h) for s in ahead[:_MAX_SAMPLES]),
        starts_at=starts_at,
        stops_at=stops_at,
        analysis_at=nowcast.analysis_at,
        covered_until=ahead[-1].valid_at if ahead else nowcast.analysis_at,
    )


def _shorten(mm_per_h: float) -> float:
    # Rounded down: 0.096 must not turn into 0.1, which the app counts as rain.
    return math.floor(min(mm_per_h, _MAX_MM_PER_H) * 100) / 100


def _swift_date(at: datetime | None) -> float | None:
    return None if at is None else (at - _SWIFT_EPOCH).total_seconds()


__all__ = ["RainCard", "rain_card"]
