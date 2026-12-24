"""GET /api/events — researched Dutch events (festivals etc.) for the SEO pages."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi import Path as PathParam
from pydantic import BaseModel

from openweer.api.dependencies import AppState, get_state
from openweer.events.models import SLUG_PATTERN, Event

router = APIRouter(prefix="/api", tags=["events"])


class EventsResponse(BaseModel):
    events: list[Event]


@router.get("/events", response_model=EventsResponse)
async def list_events(
    state: Annotated[AppState, Depends(get_state)],
    limit: Annotated[int, Query(ge=1, le=500)] = 500,
) -> EventsResponse:
    """Upcoming (and ongoing) events, soonest first."""
    today = datetime.now(UTC).date()
    events = await state.events.list_upcoming(today=today, limit=limit)
    return EventsResponse(events=events)


@router.get("/events/{slug}", response_model=Event)
async def get_event(
    state: Annotated[AppState, Depends(get_state)],
    slug: Annotated[str, PathParam(pattern=SLUG_PATTERN)],
) -> Event:
    event = await state.events.get_by_slug(slug)
    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evenement onbekend.",
        )
    return event
