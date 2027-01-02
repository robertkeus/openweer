"""GET /api/health (liveness + freshness), and two alarms: /api/health/data and /server.

`/api/health` stays 200 while the process is up, so Docker and deploys can rely
on it. `/api/health/data` answers 503 as soon as a dataset goes stale, so any
uptime monitor can watch the thing visitors actually notice. `/api/health/server` does
the same for a problem on the server that its watchdog could not solve.
"""

from __future__ import annotations

import asyncio
from datetime import UTC, datetime, timedelta
from typing import Annotated

from fastapi import APIRouter, Depends, Response, status
from pydantic import BaseModel

from openweer import __version__
from openweer.api.dependencies import AppState, get_state
from openweer.knmi.datasets import DATASETS, Dataset
from openweer.ops import read_status, server_is_fine

router = APIRouter(prefix="/api", tags=["health"])


#: KNMI publishes a little late now and then; three missed files is an outage.
_MISSED_FILES = 3
_MIN_STALE_AFTER = timedelta(minutes=30)


class DatasetFreshness(BaseModel):
    dataset: str
    filename: str | None
    ingested_at: datetime | None
    stale: bool


class HealthResponse(BaseModel):
    ok: bool
    data_fresh: bool
    version: str
    datasets: list[DatasetFreshness]


def _stale_after(ds: Dataset) -> timedelta:
    return max(_MIN_STALE_AFTER, timedelta(seconds=ds.cadence_seconds * _MISSED_FILES))


def _summary(state: AppState) -> HealthResponse:
    now = datetime.now(UTC)
    freshness: list[DatasetFreshness] = []
    for ds in DATASETS.values():
        manifest = state.ingest.read_manifest(ds)
        freshness.append(
            DatasetFreshness(
                dataset=ds.key,
                filename=manifest.filename if manifest else None,
                ingested_at=manifest.ingested_at if manifest else None,
                stale=manifest is None or now - manifest.ingested_at > _stale_after(ds),
            )
        )
    return HealthResponse(
        ok=True,
        data_fresh=not any(d.stale for d in freshness),
        version=__version__,
        datasets=freshness,
    )


@router.get("/health", response_model=HealthResponse)
async def health(state: Annotated[AppState, Depends(get_state)]) -> HealthResponse:
    return _summary(state)


@router.get("/health/data", response_model=HealthResponse)
async def health_data(
    state: Annotated[AppState, Depends(get_state)], response: Response
) -> HealthResponse:
    summary = _summary(state)
    if not summary.data_fresh:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    return summary


class ServerHealth(BaseModel):
    ok: bool


@router.get("/health/server", response_model=ServerHealth)
async def health_server(
    state: Annotated[AppState, Depends(get_state)], response: Response
) -> ServerHealth:
    """Only yes or no: what is wrong is not for everyone to see."""
    ok = server_is_fine(await asyncio.to_thread(read_status, state.settings.data_dir))
    if not ok:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    return ServerHealth(ok=ok)
