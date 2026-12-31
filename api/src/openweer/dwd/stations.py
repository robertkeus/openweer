"""What DWD's weather stations report every ten minutes, and who is nearest to a place.

DWD puts out one GeoJSON file per batch of reports. It is a literal translation of
BUFR: a flat list of values in which an item such as the sensor's height or the
period applies to all that follow it. Only the main stations are used here, about
175 of them. They measure the same things as KNMI's.
"""

from __future__ import annotations

import gzip
import io
import json
import math
import os
from collections.abc import Iterable, Iterator
from dataclasses import asdict, dataclass
from datetime import UTC, datetime, timedelta
from functools import cache
from pathlib import Path
from typing import Any

from openweer.forecast.observations import StationObservation, haversine_km

STATIONS_BASE_URL = "https://opendata.dwd.de/weather/weather_reports/synoptic/germany/geojson"
LARGEST_REPORT_FILE = 16 * 1024 * 1024  # a normal one is below 1 MB
_LARGEST_UNPACKED = 256 * 1024 * 1024

# Ten-minute reports of the main stations; the hourly ones are laid out differently.
_BULLETIN = "ISGD"
_CENTRE = "EDZW"
_STEP = timedelta(minutes=10)
# On a mountain top it can be 15 degrees colder than in the village below.
_HIGHEST_M = 1000.0
_OLDEST = timedelta(hours=2)
_FREEZING_K = 273.15

# DWD's words for the weather, and the WMO code KNMI has for the same. The first
# match counts: "DRIZZLE AND RAIN" is rain, "RAIN (OR DRIZZLE) AND SNOW" is snow.
_WEATHER_CODES: tuple[tuple[str, int], ...] = (
    ("THUNDERSTORM", 95),
    ("SNOW", 71),
    ("ICE PELLETS", 79),
    ("HAIL", 89),
    ("RAIN", 61),
    ("SHOWER", 80),
    ("PRECIPITATION", 61),
    ("DRIZZLE", 51),
    ("FOG", 45),
    ("MIST", 10),
)


@dataclass(frozen=True, slots=True)
class StationReport:
    """One station at one moment. `rain_10min_mm` covers the ten minutes before it."""

    station_id: str
    station_name: str
    lat: float
    lon: float
    height_m: float
    observed_at: datetime
    temperature_c: float | None
    wind_speed_mps: float | None
    wind_gust_mps: float | None
    wind_direction_deg: float | None
    humidity_pct: float | None
    pressure_hpa: float | None
    cloud_cover_octas: float | None
    visibility_m: float | None
    weather_code: int | None
    rain_10min_mm: float | None


def stations_file(data_dir: Path) -> Path:
    return data_dir / "raw" / "dwd_stations" / "latest.json"


# ---- reading DWD's files ----


def read_reports(content: bytes) -> list[StationReport]:
    """The ten-minute reports of the main stations in one GeoJSON file from DWD."""
    data = json.loads(_unpacked(content))
    return [report for f in data["features"] if (report := _report(f)) is not None]


def _unpacked(content: bytes) -> bytes:
    with gzip.GzipFile(fileobj=io.BytesIO(content)) as packed:
        data = packed.read(_LARGEST_UNPACKED + 1)
    if len(data) > _LARGEST_UNPACKED:
        raise ValueError("DWD station file is too large")
    return data


def _report(feature: dict[str, Any]) -> StationReport | None:
    properties = feature["properties"]
    heading = str(properties.get("abbreviated_heading", "")).split()
    if len(heading) < 2 or not heading[0].startswith(_BULLETIN) or heading[1] != _CENTRE:
        return None
    items = [(d["shortname"], d["value"]) for d in properties.values() if isinstance(d, dict)]
    first: dict[str, Any] = {}
    for name, value in items:
        first.setdefault(name, value)
    block, number = first.get("blockNumber"), first.get("stationNumber")
    lon, lat, *height = feature["geometry"]["coordinates"]
    if block is None or number is None or lat is None or lon is None:
        return None
    station_id = f"{block}{number:03d}"
    name = station_names().get(station_id) or str(first["stationOrSiteName"]).strip()
    measured = _measured(items)
    kelvin, pascal = measured.get("airTemperature"), measured.get("pressureReducedToMeanSeaLevel")
    clouds, rain = measured.get("cloudCoverTotal"), measured.get("rain")
    return StationReport(
        station_id=station_id,
        station_name=name,
        lat=float(lat),
        lon=float(lon),
        height_m=float(height[0]) if height and height[0] is not None else 0.0,
        observed_at=datetime(
            int(first["year"]),
            int(first["month"]),
            int(first["day"]),
            int(first["hour"]),
            int(first["minute"]),
            tzinfo=UTC,
        ),
        temperature_c=None if kelvin is None else round(kelvin - _FREEZING_K, 1),
        wind_speed_mps=measured.get("windSpeed"),
        wind_gust_mps=measured.get("maximumWindGustSpeed"),
        wind_direction_deg=measured.get("windDirection"),
        humidity_pct=measured.get("relativeHumidity"),
        pressure_hpa=None if pascal is None else round(pascal / 100, 1),
        # 113 % stands for "sky not visible": as good as fully clouded.
        cloud_cover_octas=None if clouds is None else round(min(clouds, 100.0) * 8 / 100, 1),
        visibility_m=measured.get("MeteorologicalOpticalRange"),
        weather_code=_weather_code(items),
        # DWD writes -0.1 for "too little to measure".
        rain_10min_mm=None if rain is None else max(0.0, rain),
    )


def _measured(items: Iterable[tuple[str, Any]]) -> dict[str, float]:
    """The first value of each kind, leaving out the thermometer just above the ground."""
    found: dict[str, float] = {}
    height: float | None = None
    minutes: float | None = None
    for name, value in items:
        if name == "heightOfSensorAboveLocalGroundOrDeckOfMarinePlatform":
            height = value
        elif name == "timePeriod":
            minutes = value
        elif value is None or isinstance(value, str):
            continue
        elif name == "airTemperature" and (height is None or height < 1.0):
            continue
        elif name == "totalPrecipitationOrTotalWaterEquivalent":
            if minutes == -10:
                found.setdefault("rain", float(value))
        else:
            found.setdefault(name, float(value))
    return found


def _weather_code(items: Iterable[tuple[str, Any]]) -> int | None:
    """The type of weather in the last minute that has one. None for nothing special."""
    texts = [v for name, v in items if name == "presentWeather" and isinstance(v, str)]
    if not texts:
        return None
    return next((code for word, code in _WEATHER_CODES if word in texts[-1]), None)


@cache
def station_names() -> dict[str, str]:
    """Full names with umlauts; the reports themselves have neither."""
    text = Path(__file__).with_name("station_names.json").read_text(encoding="utf-8")
    names: dict[str, str] = json.loads(text)
    return names


# ---- keeping the latest report per station ----


class StationLog:
    """The latest report per station, and the rain of the past day."""

    def __init__(self) -> None:
        self._latest: dict[str, StationReport] = {}
        self._rain: dict[str, dict[datetime, float]] = {}

    def add(self, reports: Iterable[StationReport]) -> None:
        for report in reports:
            known = self._latest.get(report.station_id)
            if report.temperature_c is not None and (
                known is None or report.observed_at >= known.observed_at
            ):
                self._latest[report.station_id] = report
            if report.rain_10min_mm is not None:
                rain = self._rain.setdefault(report.station_id, {})
                rain[report.observed_at] = report.rain_10min_mm

    def forget_before(self, moment: datetime) -> None:
        for station_id, rain in self._rain.items():
            self._rain[station_id] = {t: mm for t, mm in rain.items() if t >= moment}

    def observations(self) -> Iterator[StationObservation]:
        """`distance_km` is still 0 here: it depends on the place asked for."""
        for report in self._latest.values():
            values = asdict(report)
            del values["rain_10min_mm"]
            yield StationObservation(
                **values,
                distance_km=0.0,
                rainfall_1h_mm=self._rainfall(report, timedelta(hours=1)),
                rainfall_24h_mm=self._rainfall(report, timedelta(hours=24)),
            )

    def _rainfall(self, report: StationReport, period: timedelta) -> float | None:
        """The sum over `period`. None when more than a tenth of it is missing."""
        start = report.observed_at - period
        rain = self._rain.get(report.station_id, {})
        parts = [mm for t, mm in rain.items() if start < t <= report.observed_at]
        return round(sum(parts), 1) if len(parts) >= 0.9 * (period / _STEP) else None


def write_stations(path: Path, observations: Iterable[StationObservation]) -> int:
    rows = [asdict(o) | {"observed_at": o.observed_at.isoformat()} for o in observations]
    path.parent.mkdir(parents=True, exist_ok=True)
    partial = path.with_name(f"{path.name}.{os.getpid()}.part")
    partial.write_text(json.dumps(rows, ensure_ascii=False), encoding="utf-8")
    os.replace(partial, path)
    return len(rows)


def nearest_dwd_observation(
    path: Path, lat: float, lon: float, *, now: datetime
) -> StationObservation | None:
    """The nearest station with a recent report, mountain tops excluded."""
    if not path.is_file():
        return None
    nearest: StationObservation | None = None
    for row in json.loads(path.read_text(encoding="utf-8")):
        row["observed_at"] = datetime.fromisoformat(row["observed_at"])
        if row["height_m"] >= _HIGHEST_M or now - row["observed_at"] > _OLDEST:
            continue
        row["distance_km"] = haversine_km(lat, lon, row["lat"], row["lon"])
        if row["distance_km"] < (nearest.distance_km if nearest else math.inf):
            nearest = StationObservation(**row)
    return nearest
