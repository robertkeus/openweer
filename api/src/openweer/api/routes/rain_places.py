"""GET /api/rain/places — the 2 h nowcast for the known cities in one call.

Lets a page show "Droog tot 14:45" next to every city without a request per
city. The radar file is parsed once; the result is reused until a new radar or
observation file arrives.
"""

from __future__ import annotations

import asyncio
from datetime import datetime
from pathlib import Path
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status
from pydantic import BaseModel

from openweer._logging import get_logger
from openweer.api.dependencies import AppState, get_state, latest_radar_forecast_path
from openweer.api.routes._chat_prompt import MAJOR_CITIES
from openweer.api.routes.rain import RainSampleOut
from openweer.api.routes.weather import MAX_STATION_KM
from openweer.forecast.observations import latest_observation_path, nearest_station_observation
from openweer.forecast.rain_2h import sample_rain_nowcasts
from openweer.knmi.datasets import get_dataset

log = get_logger(__name__)

router = APIRouter(prefix="/api", tags=["rain"])


class PlaceRain(BaseModel):
    name: str
    lat: float
    lon: float
    temperature_c: float | None
    samples: list[RainSampleOut]


class PlacesResponse(BaseModel):
    analysis_at: datetime
    places: list[PlaceRain]


_CacheKey = tuple[Path, Path | None]
_cache: dict[_CacheKey, PlacesResponse] = {}


@router.get("/rain/places", response_model=PlacesResponse)
async def rain_places(
    state: Annotated[AppState, Depends(get_state)], response: Response
) -> PlacesResponse:
    radar_path = latest_radar_forecast_path(state)
    if radar_path is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No radar_forecast file ingested yet.",
        )
    obs_path = latest_observation_path(state.ingest.raw_dir(get_dataset("obs_10min")))
    key = (radar_path, obs_path)
    if key not in _cache:
        fresh = await asyncio.to_thread(_build, radar_path, obs_path)
        _cache.clear()
        _cache[key] = fresh
    response.headers["Cache-Control"] = "public, max-age=60"
    return _cache[key]


def _build(radar_path: Path, obs_path: Path | None) -> PlacesResponse:
    nowcasts = sample_rain_nowcasts(radar_path, [(c.lat, c.lon) for c in MAJOR_CITIES])
    return PlacesResponse(
        analysis_at=nowcasts[0].analysis_at,
        places=[
            PlaceRain(
                name=city.name,
                lat=city.lat,
                lon=city.lon,
                temperature_c=_temperature(obs_path, city.lat, city.lon),
                samples=[
                    RainSampleOut(
                        minutes_ahead=s.minutes_ahead,
                        mm_per_h=s.mm_per_h,
                        valid_at=s.valid_at,
                    )
                    for s in nowcast.samples
                ],
            )
            for city, nowcast in zip(MAJOR_CITIES, nowcasts, strict=True)
            if nowcast.samples
        ],
    )


def _temperature(obs_path: Path | None, lat: float, lon: float) -> float | None:
    """Nearest station's temperature. Optional: rain is what this endpoint is for."""
    if obs_path is None:
        return None
    try:
        station = nearest_station_observation(obs_path, lat, lon)
    except Exception:
        log.exception("rain_places.temperature_failed")
        return None
    return station.temperature_c if station.distance_km <= MAX_STATION_KM else None
