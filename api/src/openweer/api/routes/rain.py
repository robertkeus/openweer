"""GET /api/rain/{lat}/{lon} — minute-by-minute rain at a point.

Combines past observations (the last ~2 h of ingested radar files, one
image1 each) with the 2 h radar nowcast (5-min cadence) and the hourly forecast
of HARMONIE-AROME, ICON-D2 in Germany or UKV in the UK (one sample per hour), so the
slider's bar graph is filled from `-2 h` history through `+24 h` outlook in a
single payload.
"""

from __future__ import annotations

import asyncio
from datetime import datetime
from pathlib import Path
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status
from pydantic import BaseModel

from openweer.api._bbox import LatPath, LonPath, require_covered
from openweer.api.dependencies import (
    AppState,
    get_state,
)
from openweer.forecast.rain_2h import sample_rain_nowcast
from openweer.forecast.rain_history import sample_rain_history
from openweer.forecast.rain_models import sample_models_at_point
from openweer.grids.latest import latest_harmonie, latest_icon, latest_nowcast, latest_ukv
from openweer.knmi.datasets import get_dataset

router = APIRouter(prefix="/api", tags=["rain"])

# How far the timeline looks ahead. DWD's and the Met Office's models go on for longer.
_OUTLOOK_MINUTES = 24 * 60


class RainSampleOut(BaseModel):
    minutes_ahead: int
    mm_per_h: float
    valid_at: datetime


class RainResponse(BaseModel):
    lat: float
    lon: float
    analysis_at: datetime
    samples: list[RainSampleOut]


@router.get(
    "/rain/{lat}/{lon}", response_model=RainResponse, dependencies=[Depends(require_covered)]
)
async def rain(
    state: Annotated[AppState, Depends(get_state)],
    response: Response,
    lat: LatPath,
    lon: LonPath,
) -> RainResponse:
    hdf5_path = latest_nowcast(state.ingest)
    if hdf5_path is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No radar_forecast file ingested yet.",
        )

    response.headers["Cache-Control"] = "public, max-age=60"
    # Sampling is file and CPU work; in a thread it leaves the event loop free.
    answer = await asyncio.to_thread(_answer, state, hdf5_path, lat, lon)
    if answer is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Voor deze plek zijn er nu geen radargegevens.",
        )
    return answer


def _answer(state: AppState, hdf5_path: Path, lat: float, lon: float) -> RainResponse | None:
    """The timeline for one place; None where the radar has no data."""
    nowcast = sample_rain_nowcast(hdf5_path, lat=lat, lon=lon, data_dir=state.ingest.root)
    if not nowcast.samples:
        return None
    analysis_at = nowcast.analysis_at
    # History fills the slider's bars to the left of "Nu", a forecast model those past
    # the nowcast. Both are extras: files that are missing or broken only leave gaps.
    radar_dir = state.ingest.raw_dir(get_dataset("radar_forecast"))
    samples = sample_rain_history(
        radar_dir, lat=lat, lon=lon, analysis_at=analysis_at, data_dir=state.ingest.root
    )
    samples += nowcast.samples
    end = max(s.minutes_ahead for s in nowcast.samples)
    hourly = sample_models_at_point(
        latest_harmonie(state.ingest),
        latest_icon(state.ingest.root),
        latest_ukv(state.ingest.root),
        lat=lat,
        lon=lon,
        analysis_at=analysis_at,
    )
    samples += (s for s in hourly if end < s.minutes_ahead <= _OUTLOOK_MINUTES)
    return RainResponse(
        lat=lat,
        lon=lon,
        analysis_at=analysis_at,
        samples=[
            RainSampleOut(minutes_ahead=s.minutes_ahead, mm_per_h=s.mm_per_h, valid_at=s.valid_at)
            for s in sorted(samples, key=lambda s: s.minutes_ahead)
        ],
    )
