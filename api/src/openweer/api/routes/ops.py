"""For Claude, when the watchdog on the server calls for help: look, and restart something.

GET  /api/ops/status   what the watchdog measured and did
POST /api/ops/actions  ask it for one action from a fixed list

The only part of the API that is not public. Without OPENWEER_OPS_KEY it does not exist.
"""

from __future__ import annotations

import asyncio
import secrets
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from pydantic import BaseModel, ConfigDict

from openweer._logging import get_logger
from openweer.api.dependencies import AppState, get_state
from openweer.ops import OpsAction, OpsStatus, read_status, request_action

log = get_logger(__name__)


def require_key(
    request: Request, response: Response, state: Annotated[AppState, Depends(get_state)]
) -> None:
    """A wrong key looks the same as no such page, so nobody learns that this exists."""
    key = state.settings.ops_key.get_secret_value()
    scheme, _, given = request.headers.get("authorization", "").partition(" ")
    right = secrets.compare_digest(given.encode(), key.encode())
    if not key or scheme.lower() != "bearer" or not right:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not Found")
    response.headers["Cache-Control"] = "no-store"


router = APIRouter(
    prefix="/api/ops", tags=["ops"], dependencies=[Depends(require_key)], include_in_schema=False
)

_NO_WATCHDOG = HTTPException(
    status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="The watchdog is not running."
)


class ActionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    action: OpsAction


class ActionAccepted(BaseModel):
    accepted: OpsAction
    next: str = "Runs within two minutes. See actions_past_day in /api/ops/status."


@router.get("/status", response_model=OpsStatus)
async def ops_status(state: Annotated[AppState, Depends(get_state)]) -> OpsStatus:
    found = await asyncio.to_thread(read_status, state.settings.data_dir)
    if found is None:
        raise _NO_WATCHDOG
    return found


@router.post("/actions", response_model=ActionAccepted, status_code=status.HTTP_202_ACCEPTED)
async def ops_action(
    body: ActionRequest, state: Annotated[AppState, Depends(get_state)]
) -> ActionAccepted:
    if not await asyncio.to_thread(request_action, state.settings.data_dir, body.action):
        raise _NO_WATCHDOG
    log.warning("ops.action_requested", action=body.action.value)
    return ActionAccepted(accepted=body.action)
