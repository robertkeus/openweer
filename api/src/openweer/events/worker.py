"""Weekly research loop: Wikidata -> validate -> store -> GreenPT enrich.

Runs inside the ingest service's TaskGroup (like PusherLoop). One cycle is
also runnable on demand via ``python -m openweer.events --once``.
"""

from __future__ import annotations

import asyncio
from dataclasses import dataclass
from datetime import UTC, date, datetime, timedelta
from typing import Any

import httpx

from openweer._logging import get_logger
from openweer.events.enrich import generate_description
from openweer.events.repository import EventRepository
from openweer.events.research import build_sparql_query, parse_bindings, validate
from openweer.knmi._security import assert_wikidata_url
from openweer.settings import Settings

log = get_logger(__name__)

_WIKIDATA_SPARQL_URL = "https://query.wikidata.org/sparql"
#: WDQS etiquette requires an identifying User-Agent.
_USER_AGENT = "OpenWeer/1.0 (https://openweer.nl; hello@openweer.nl)"
_TIMEOUT = httpx.Timeout(120.0, connect=10.0)
#: Cap GreenPT calls per cycle so one run never burns the whole budget.
_ENRICH_LIMIT = 25
#: Keep pages of just-ended events for a year (people search "weer Pinkpop"
#: right after the festival too); prune after that.
_PRUNE_AFTER_DAYS = 365
_RECHECK_INTERVAL_S = 3600.0


@dataclass(slots=True)
class EventsResearchLoop:
    """Drives the autonomous weekly event research."""

    repository: EventRepository
    settings: Settings

    async def run(self) -> None:
        """Forever: run a cycle whenever the last one is older than the interval."""
        interval = timedelta(hours=self.settings.events_research_interval_hours)
        log.info("events.research.start", interval_hours=interval.total_seconds() / 3600)
        while True:
            try:
                last = await self.repository.last_research_at()
                if last is None or datetime.now(UTC) - last >= interval:
                    await self.run_once()
            except asyncio.CancelledError:
                raise
            except Exception:
                log.exception("events.research.cycle_failed")
            await asyncio.sleep(_RECHECK_INTERVAL_S)

    async def run_once(self) -> None:
        """One full research cycle. Raises only on programmer errors."""
        now = datetime.now(UTC)
        today = now.date()

        payload = await self._fetch_wikidata(today)
        candidates = parse_bindings(payload)
        events = validate(candidates, today=today, now=now)
        stored = await self.repository.upsert_events(events)
        pruned = await self.repository.prune_ended_before(
            today - timedelta(days=_PRUNE_AFTER_DAYS)
        )
        if events:  # an empty answer is more likely a fault than an empty calendar
            pruned += await self.repository.prune_upcoming_except(
                {e.wikidata_id for e in events}, today=today
            )
        enriched = await self._enrich_missing()
        await self.repository.set_last_research_at(now)
        log.info(
            "events.research.done",
            candidates=len(candidates),
            valid=len(events),
            stored=stored,
            pruned=pruned,
            enriched=enriched,
        )

    async def _fetch_wikidata(self, today: date) -> dict[str, Any]:
        url = assert_wikidata_url(_WIKIDATA_SPARQL_URL)
        async with httpx.AsyncClient(timeout=_TIMEOUT) as client:
            resp = await client.get(
                url,
                params={"query": build_sparql_query(today), "format": "json"},
                headers={"User-Agent": _USER_AGENT},
            )
            resp.raise_for_status()
            data: dict[str, Any] = resp.json()
            return data

    async def _enrich_missing(self) -> int:
        """Generate descriptions for events that lack one. Failures skip, not abort."""
        if not self.settings.greenpt_api_key.get_secret_value():
            log.info("events.enrich.skipped_no_key")
            return 0
        todo = await self.repository.list_missing_description(limit=_ENRICH_LIMIT)
        done = 0
        for event in todo:
            result = await generate_description(event, self.settings)
            if result is None:
                continue
            description, faq = result
            await self.repository.set_description(event.wikidata_id, description, faq)
            done += 1
        return done
