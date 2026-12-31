"""Routes for the rain Live Activity on an iPhone.

The app registers the push token of a running activity with its place, and takes
it back when it ends the activity itself. `openweer.live_activity` does the rest.

  PUT    /api/live-activities/{token}  — follow the rain for this activity
  DELETE /api/live-activities/{token}  — stop following
"""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi import Path as PathParam

from openweer._logging import get_logger
from openweer.api.dependencies import AppState, get_state
from openweer.live_activity.models import HEX_PATTERN, LiveActivityPlace

log = get_logger(__name__)

router = APIRouter(prefix="/api/live-activities", tags=["live-activities"])

TokenPath = Annotated[str, PathParam(pattern=HEX_PATTERN)]


@router.put("/{token}", status_code=status.HTTP_204_NO_CONTENT)
async def follow(
    token: TokenPath,
    body: LiveActivityPlace,
    state: Annotated[AppState, Depends(get_state)],
) -> None:
    saved = await state.live_activities.save(
        token=token, latitude=body.latitude, longitude=body.longitude
    )
    if not saved:
        log.warning("live_activity.full")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Too many Live Activities right now.",
        )
    log.info("live_activity.registered", token_tail=token[-6:])


@router.delete("/{token}", status_code=status.HTTP_204_NO_CONTENT)
async def unfollow(
    token: TokenPath,
    state: Annotated[AppState, Depends(get_state)],
) -> None:
    """Also fine for an unknown token: the worker may have removed it first."""
    await state.live_activities.delete(token)
