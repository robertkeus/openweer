"""GET /api/rain/places — the 2 h nowcast for the known cities in one call.

Lets a page show "Droog tot 14:45" next to every city without a request per
city. The radar files are parsed once; the result is reused until a new radar or
observation file is in use.
"""

from __future__ import annotations

import asyncio
from datetime import datetime
from pathlib import Path
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status
from pydantic import BaseModel

from openweer._logging import get_logger
from openweer.api.dependencies import AppState, get_state
from openweer.api.routes._chat_prompt import MAJOR_CITIES
from openweer.api.routes.rain import RainSampleOut
from openweer.api.routes.weather import MAX_STATION_KM, nearest_stations
from openweer.dwd.radar import rv_files, rv_folder
from openweer.dwd.stations import stations_file
from openweer.forecast.observations import latest_observation_path
from openweer.forecast.rain_2h import sample_rain_nowcasts
from openweer.grids.latest import latest_nowcast
from openweer.grids.store import DWD_NOWCAST, UK_RADAR, usable
from openweer.knmi.datasets import get_dataset
from openweer.metoffice.radar import radar_files, radar_folder
from openweer.metoffice.stations import uk_stations_file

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


_CacheKey = tuple[Path | float | None, ...]
_cache: dict[_CacheKey, PlacesResponse] = {}


@router.get("/rain/places", response_model=PlacesResponse)
async def rain_places(
    state: Annotated[AppState, Depends(get_state)], response: Response
) -> PlacesResponse:
    radar_path = latest_nowcast(state.ingest)
    if radar_path is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No radar_forecast file ingested yet.",
        )
    key = _sources(state, radar_path)
    if key not in _cache:
        fresh = await asyncio.to_thread(_build, radar_path, state.ingest.root)
        _cache.clear()
        _cache[key] = fresh
    response.headers["Cache-Control"] = "public, max-age=60"
    return _cache[key]


def _sources(state: AppState, radar_path: Path) -> _CacheKey:
    """The newest file of each weather service, for the radar and for the stations."""
    root = state.ingest.root
    german_radar = usable(DWD_NOWCAST, rv_files(rv_folder(root)))
    british_radar = usable(UK_RADAR, radar_files(radar_folder(root)))
    return (
        radar_path,
        latest_observation_path(state.ingest.raw_dir(get_dataset("obs_10min"))),
        german_radar[-1][1] if german_radar else None,
        british_radar[-1][1] if british_radar else None,
        _written_at(stations_file(root)),
        _written_at(uk_stations_file(root)),
    )


def _written_at(path: Path) -> float | None:
    """For a file that keeps its name, so only its age tells that it is new."""
    try:
        return path.stat().st_mtime
    except FileNotFoundError:
        return None


def _build(radar_path: Path, data_dir: Path) -> PlacesResponse:
    nowcasts = sample_rain_nowcasts(
        radar_path, [(c.lat, c.lon) for c in MAJOR_CITIES], data_dir=data_dir
    )
    return PlacesResponse(
        analysis_at=nowcasts[0].analysis_at,
        places=[
            PlaceRain(
                name=city.name,
                lat=city.lat,
                lon=city.lon,
                temperature_c=_temperature(data_dir, city.lat, city.lon),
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


def _temperature(data_dir: Path, lat: float, lon: float) -> float | None:
    """Nearest station's temperature. Optional: rain is what this endpoint is for."""
    try:
        stations = nearest_stations(data_dir, lat, lon).values()
    except Exception:
        log.exception("rain_places.temperature_failed")
        return None
    near = [s for s in stations if s.distance_km <= MAX_STATION_KM]
    return min(near, key=lambda s: s.distance_km).temperature_c if near else None
