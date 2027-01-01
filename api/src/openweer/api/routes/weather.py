"""GET /api/weather/{lat}/{lon} — what the nearest weather station measures now."""

from __future__ import annotations

import asyncio
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

from openweer.api._bbox import LatPath, LonPath, require_covered
from openweer.api.dependencies import AppState, get_state
from openweer.api.routes.forecast_hourly import forecast_hourly
from openweer.dwd.stations import stations_file
from openweer.forecast.observations import (
    StationObservation,
    latest_observation_path,
    nearest_station_observation,
)
from openweer.forecast.station_file import nearest_in_file
from openweer.metoffice.stations import uk_stations_file

router = APIRouter(prefix="/api", tags=["weather"])

# KNMI measures in the Netherlands, DWD in Germany and the Met Office in the UK. Further
# away, as in the Ardennes, the nearest station says nothing about the place itself.
MAX_STATION_KM = 75.0
_FORECAST_PATIENCE_S = 3.0

ConditionKind = Literal[
    "clear",
    "partly-cloudy",
    "cloudy",
    "fog",
    "drizzle",
    "rain",
    "thunder",
    "snow",
    "unknown",
]


Network = Literal["knmi", "dwd", "metoffice"]


class WeatherStation(BaseModel):
    name: str
    id: str
    lat: float
    lon: float
    distance_km: float
    network: Network = "knmi"


class CurrentWeather(BaseModel):
    observed_at: datetime
    temperature_c: float | None
    feels_like_c: float | None
    condition: ConditionKind
    condition_label: str  # Dutch
    wind_speed_mps: float | None
    wind_speed_bft: int | None
    wind_direction_deg: float | None
    wind_direction_compass: str | None  # NW, ZZW, etc.
    humidity_pct: float | None
    pressure_hpa: float | None
    rainfall_1h_mm: float | None
    rainfall_24h_mm: float | None
    cloud_cover_octas: float | None
    visibility_m: float | None


class WeatherResponse(BaseModel):
    station: WeatherStation
    current: CurrentWeather


@router.get(
    "/weather/{lat}/{lon}", response_model=WeatherResponse, dependencies=[Depends(require_covered)]
)
async def weather(
    state: Annotated[AppState, Depends(get_state)],
    lat: LatPath,
    lon: LonPath,
) -> WeatherResponse:
    found = await asyncio.to_thread(nearest_stations, state.settings.data_dir, lat, lon)
    if not found:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Geen waarnemingen beschikbaar.",
        )
    network, obs = min(found.items(), key=lambda item: item[1].distance_km)
    if obs.distance_km > MAX_STATION_KM:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Er staat geen weerstation in de buurt van deze plek.",
        )
    sky = obs.cloud_cover_octas
    if _classify_condition(obs.weather_code, sky, obs.rainfall_1h_mm) == "unknown":
        sky = await _expected_clouds(lat, lon)
    return _to_response(obs, network, sky)


async def _expected_clouds(lat: float, lon: float) -> float | None:
    """How cloudy the forecast says it is, in eighths. British stations do not report the sky."""
    try:
        async with asyncio.timeout(_FORECAST_PATIENCE_S):
            forecast = await forecast_hourly(lat, lon)
    except (HTTPException, TimeoutError):
        return None
    now = datetime.now(UTC)
    for hour in forecast.hours:
        if hour.time <= now < hour.time + timedelta(hours=1) and hour.cloud_cover_pct is not None:
            return hour.cloud_cover_pct * 8 / 100
    return None


def nearest_stations(data_dir: Path, lat: float, lon: float) -> dict[Network, StationObservation]:
    """The nearest station of each network that has measurements."""
    found: dict[Network, StationObservation] = {}
    nc_path = latest_observation_path(
        data_dir / "raw" / "10-minute-in-situ-meteorological-observations"
    )
    if nc_path is not None:
        found["knmi"] = nearest_station_observation(nc_path, lat, lon)
    files: dict[Network, Path] = {
        "dwd": stations_file(data_dir),
        "metoffice": uk_stations_file(data_dir),
    }
    now = datetime.now(UTC)
    for network, path in files.items():
        nearest = nearest_in_file(path, lat, lon, now=now)
        if nearest is not None:
            found[network] = nearest
    return found


def _to_response(
    obs: StationObservation, network: Network, sky_octas: float | None
) -> WeatherResponse:
    kind = _classify_condition(obs.weather_code, sky_octas, obs.rainfall_1h_mm)
    return WeatherResponse(
        station=WeatherStation(
            name=obs.station_name,
            id=obs.station_id,
            lat=obs.lat,
            lon=obs.lon,
            distance_km=round(obs.distance_km, 1),
            network=network,
        ),
        current=CurrentWeather(
            observed_at=obs.observed_at,
            temperature_c=obs.temperature_c,
            feels_like_c=_feels_like(obs.temperature_c, obs.wind_speed_mps, obs.humidity_pct),
            condition=kind,
            condition_label=_CONDITION_NL[kind],
            wind_speed_mps=obs.wind_speed_mps,
            wind_speed_bft=_beaufort(obs.wind_speed_mps),
            wind_direction_deg=obs.wind_direction_deg,
            wind_direction_compass=_compass_nl(obs.wind_direction_deg),
            humidity_pct=obs.humidity_pct,
            pressure_hpa=obs.pressure_hpa,
            rainfall_1h_mm=obs.rainfall_1h_mm,
            rainfall_24h_mm=obs.rainfall_24h_mm,
            cloud_cover_octas=obs.cloud_cover_octas,
            visibility_m=obs.visibility_m,
        ),
    )


def _classify_condition(
    ww: int | None, cloud_octas: float | None, rain_1h: float | None
) -> ConditionKind:
    """Map WMO `ww` code (0-99) plus fallback signals to a UI condition kind."""
    if ww is not None:
        if 95 <= ww <= 99:
            return "thunder"
        if 70 <= ww <= 79 or 85 <= ww <= 86:
            return "snow"
        if 60 <= ww <= 69 or 80 <= ww <= 84:
            return "rain"
        if 50 <= ww <= 59:
            return "drizzle"
        if 40 <= ww <= 49 or 10 <= ww <= 19:
            return "fog"
        if ww == 0:
            return "clear"
        if 1 <= ww <= 3:
            return "partly-cloudy"
        if 4 <= ww <= 9:
            return "cloudy"
    # Fallback heuristics when ww is missing.
    if rain_1h is not None and rain_1h > 0.05:
        return "rain"
    if cloud_octas is not None:
        if cloud_octas <= 1:
            return "clear"
        if cloud_octas <= 4:
            return "partly-cloudy"
        return "cloudy"
    return "unknown"


_CONDITION_NL: dict[ConditionKind, str] = {
    "clear": "Helder",
    "partly-cloudy": "Half bewolkt",
    "cloudy": "Bewolkt",
    "fog": "Mist",
    "drizzle": "Motregen",
    "rain": "Regen",
    "thunder": "Onweer",
    "snow": "Sneeuw",
    "unknown": "Onbekend",
}


# Beaufort cut-offs in m/s (lower bound of each force).
_BEAUFORT_THRESHOLDS_MPS = (
    0.3, 1.6, 3.4, 5.5, 8.0, 10.8, 13.9, 17.2, 20.8, 24.5, 28.5, 32.7,
)


def _beaufort(speed_mps: float | None) -> int | None:
    if speed_mps is None:
        return None
    bft = 0
    for i, t in enumerate(_BEAUFORT_THRESHOLDS_MPS, start=1):
        if speed_mps >= t:
            bft = i
    return bft


_COMPASS_NL = (
    "N", "NNO", "NO", "ONO",
    "O", "OZO", "ZO", "ZZO",
    "Z", "ZZW", "ZW", "WZW",
    "W", "WNW", "NW", "NNW",
)


def _compass_nl(deg: float | None) -> str | None:
    if deg is None:
        return None
    idx = int((deg % 360) / 22.5 + 0.5) % 16
    return _COMPASS_NL[idx]


def _feels_like(
    temp_c: float | None, wind_mps: float | None, humidity_pct: float | None
) -> float | None:
    """Apparent temperature: wind chill below 10°C, AT for the rest, else None.

    Both formulas are well-known approximations; we round to one decimal.
    """
    if temp_c is None:
        return None
    if temp_c <= 10.0 and wind_mps is not None and wind_mps > 1.34:  # 4.8 km/h
        # Wind-chill (Steadman) — Dutch KNMI uses the JAG/TI variant which
        # is close enough for the UI strip we're building here.
        v_kmh = wind_mps * 3.6
        wci: float = (
            13.12
            + 0.6215 * temp_c
            - 11.37 * (v_kmh**0.16)
            + 0.3965 * temp_c * (v_kmh**0.16)
        )
        return round(wci, 1)
    if temp_c >= 26.0 and humidity_pct is not None:
        # Steadman apparent temperature (simplified): adds humidity-driven heat.
        e: float = (humidity_pct / 100) * 6.105 * 2.71828 ** ((17.27 * temp_c) / (237.7 + temp_c))
        at = temp_c + 0.348 * e - 0.7 * (wind_mps or 0) - 4.25
        return round(at, 1)
    return round(temp_c, 1)
