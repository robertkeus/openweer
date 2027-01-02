"""Finds the phones that no longer have the app, so their data can go.

Apple tells that an app is gone only in answer to a push. A phone that gets no
rain alerts, because it stays dry or has no favorites, would keep its row for
good. So a phone we have not heard from in a week gets a silent push, which shows
nothing and only serves to get that answer. Opening the app counts as a sign of
life, so most phones never get one.
"""

from __future__ import annotations

import asyncio
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta

from openweer._logging import get_logger
from openweer.devices.apns import APNsClient, Delivery
from openweer.devices.repository import DeviceRepository

log = get_logger(__name__)

QUIET_FOR = timedelta(days=7)


@dataclass(slots=True)
class TokenCheckLoop:
    """Owns the daily round past the phones that have been quiet."""

    repository: DeviceRepository
    apns: APNsClient
    interval_seconds: float = 24 * 60 * 60

    async def run(self) -> None:
        """Run forever; cancels propagate through the TaskGroup."""
        while True:
            try:
                await self.check(datetime.now(UTC))
            except asyncio.CancelledError:
                raise
            except Exception:
                log.exception("devices.token_check.failed")
            await asyncio.sleep(self.interval_seconds)

    async def check(self, now: datetime) -> int:
        """Ask Apple about every quiet phone; returns how many were removed."""
        if not self.apns.configured:
            return 0
        quiet = await self.repository.quiet_since((now - QUIET_FOR).isoformat())
        removed = 0
        for token in quiet:
            delivery = await self.apns.probe(token)
            if delivery is Delivery.GONE:
                removed += await self.repository.delete_device(token)
            elif delivery is Delivery.SENT:
                await self.repository.record_token_check(token, checked_at=now)
        log.info("devices.token_check.done", checked=len(quiet), removed=removed)
        return removed


__all__ = ["QUIET_FOR", "TokenCheckLoop"]
