"""GET /api/events — festivals, sport and holidays in the four countries we cover."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi import Path as PathParam
from pydantic import BaseModel

from openweer.api.dependencies import AppState, get_state
from openweer.events.curated import curated_events, merge_events
from openweer.events.models import SLUG_PATTERN, CuratedEvent, PublicEvent

router = APIRouter(prefix="/api", tags=["events"])


class EventsResponse(BaseModel):
    events: list[PublicEvent]


Curated = Annotated[tuple[CuratedEvent, ...], Depends(curated_events)]


@router.get("/events", response_model=EventsResponse)
async def list_events(
    state: Annotated[AppState, Depends(get_state)],
    curated: Curated,
    limit: Annotated[int, Query(ge=1, le=500)] = 500,
) -> EventsResponse:
    """Upcoming (and ongoing) events, soonest first."""
    today = datetime.now(UTC).date()
    researched = await state.events.list_upcoming(today=today, limit=limit)
    events = merge_events(curated, researched, today=today)
    return EventsResponse(events=events[:limit])


@router.get("/events/{slug}", response_model=PublicEvent)
async def get_event(
    state: Annotated[AppState, Depends(get_state)],
    curated: Curated,
    slug: Annotated[str, PathParam(pattern=SLUG_PATTERN)],
) -> PublicEvent:
    ours = next((e for e in curated if e.slug == slug), None)
    if ours is not None:
        return PublicEvent.of(ours)
    event = await state.events.get_by_slug(slug)
    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evenement onbekend.",
        )
    return PublicEvent.of(event)
