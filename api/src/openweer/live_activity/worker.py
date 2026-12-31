"""Live Activity loop: follow the radar for every activity and push what changed.

Runs in the ingest service next to the rain alerts. It looks every minute, so an
activity goes within about a minute of the radar saying that it stays dry.
"""

from __future__ import annotations

import asyncio
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from pathlib import Path

from openweer._logging import get_logger
from openweer.devices.apns import APNsClient, Delivery
from openweer.dwd.radar import rv_folder
from openweer.forecast.rain_2h import RainNowcast, sample_rain_nowcasts
from openweer.ingest.storage import IngestStorage
from openweer.knmi.datasets import get_dataset
from openweer.live_activity.content import RainCard, rain_card
from openweer.live_activity.payload import end_payload, update_payload
from openweer.live_activity.repository import LiveActivity, LiveActivityRepository

log = get_logger(__name__)

# iOS stops an activity after eight hours but leaves it on the lock screen for
# four more, where nothing can change it. So it goes just before that.
MAX_AGE = timedelta(hours=7, minutes=45)


@dataclass(slots=True)
class LiveActivityLoop:
    """Owns the periodic compare-and-push cycle."""

    repository: LiveActivityRepository
    apns: APNsClient
    storage: IngestStorage
    interval_seconds: int = 60

    async def run(self) -> None:
        """Run forever; cancels propagate through the TaskGroup."""
        log.info("live_activity.start", interval_s=self.interval_seconds)
        while True:
            try:
                await self._tick(datetime.now(UTC))
            except asyncio.CancelledError:
                raise
            except Exception:
                log.exception("live_activity.tick_failed")
            await asyncio.sleep(self.interval_seconds)

    async def _tick(self, now: datetime) -> None:
        activities = await self.repository.list_all()
        if not activities:
            return
        old = [a for a in activities if now - a.created_at >= MAX_AGE]
        for activity in old:
            await self._end(activity, now)

        running = [a for a in activities if now - a.created_at < MAX_AGE]
        nowcasts = await self._nowcasts(running)
        ended, updated = len(old), 0
        for activity in running:
            nowcast = nowcasts.get((activity.latitude, activity.longitude))
            if nowcast is None:
                continue
            card = rain_card(nowcast, now)
            if not card.rain_ahead:
                await self._end(activity, now)
                ended += 1
            elif await self._update(activity, card, now):
                updated += 1
        if ended or updated:
            log.info(
                "live_activity.tick_done", running=len(running), updated=updated, ended=ended
            )

    async def _update(self, activity: LiveActivity, card: RainCard, now: datetime) -> bool:
        analysis_at, words = card.analysis_at.isoformat(), card.words(now)
        if (activity.analysis_at, activity.words) == (analysis_at, words):
            return False
        # iOS rations urgent pushes. Only new words are urgent; a new chart can wait.
        urgent = activity.words is not None and activity.words != words
        delivery = await self.apns.send_live_activity(
            activity.token, update_payload(card, now), urgent=urgent
        )
        if delivery is Delivery.SENT:
            await self.repository.mark_sent(activity, analysis_at=analysis_at, words=words)
        elif delivery is Delivery.GONE:
            await self.repository.delete(activity.token)
        return delivery is Delivery.SENT

    async def _end(self, activity: LiveActivity, now: datetime) -> None:
        """On a passing failure the row stays, so the next tick tries again."""
        delivery = await self.apns.send_live_activity(
            activity.token, end_payload(now), urgent=True
        )
        if delivery is not Delivery.FAILED or now - activity.created_at >= 2 * MAX_AGE:
            await self.repository.delete(activity.token)

    async def _nowcasts(
        self, activities: list[LiveActivity]
    ) -> dict[tuple[float, float], RainNowcast]:
        path = self._latest_nowcast_path()
        points = sorted({(a.latitude, a.longitude) for a in activities})
        if path is None or not points:
            return {}
        try:
            nowcasts = await asyncio.to_thread(
                sample_rain_nowcasts, path, points, dwd_dir=rv_folder(self.storage.root)
            )
        except Exception:
            log.exception("live_activity.sample_failed", file=path.name)
            return {}
        return {(n.lat, n.lon): n for n in nowcasts}

    def _latest_nowcast_path(self) -> Path | None:
        dataset = get_dataset("radar_forecast")
        manifest = self.storage.read_manifest(dataset)
        if manifest is None:
            return None
        path = self.storage.raw_path(dataset, manifest.filename)
        return path if path.exists() else None


__all__ = ["MAX_AGE", "LiveActivityLoop"]
