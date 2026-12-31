"""What British weather stations report, from MeteoGate.

MeteoGate is where Europe's weather services share their measurements (CC BY 4.0).
About 50 stations of the Met Office report every ten minutes there, some 130 once
per hour. `station_names.json` lists the ones we use: no mountain tops, because
they say nothing about the villages below.
"""

from __future__ import annotations

import json
from collections.abc import Mapping
from datetime import datetime, timedelta
from functools import cache
from pathlib import Path
from typing import Any
from urllib.parse import urlencode

from openweer.forecast.observations import StationObservation
from openweer.tiler.radar_choice import UK_AREA

STATIONS_URL = (
    "https://api.meteogate.eu/eu-eumetnet-surface-observations/collections/observations/area"
)
LARGEST_ANSWER = 16 * 1024 * 1024  # a normal one is below 1 MB
# The hourly stations come in up to an hour late.
_LOOK_BACK = timedelta(hours=2)

# Our field, and what MeteoGate calls it: quantity, height, method and period.
_QUANTITIES = {
    "temperature_c": "air_temperature:*:point:PT0S",
    "humidity_pct": "relative_humidity:*:point:PT0S",
    "pressure_hpa": "air_pressure_at_mean_sea_level:0.0:point:PT0S",
    "wind_speed_mps": "wind_speed:10.0:point:PT10M",
    "wind_gust_mps": "wind_speed_of_gust:10.0:point:PT10M",
    "wind_direction_deg": "wind_from_direction:10.0:point:PT10M",
    "rainfall_1h_mm": "precipitation_amount:0.0:sum:PT1H",
    "rainfall_24h_mm": "precipitation_amount:0.0:sum:PT24H",
}


def uk_stations_file(data_dir: Path) -> Path:
    return data_dir / "raw" / "metoffice_stations" / "latest.json"


def stations_url(now: datetime) -> str:
    """The address for everything measured in the UK in the last two hours."""
    west, south, east, north = UK_AREA
    corners = ((west, south), (east, south), (east, north), (west, north), (west, south))
    query = {
        "coords": f"POLYGON(({','.join(f'{lon} {lat}' for lon, lat in corners)}))",
        "datetime": f"{now - _LOOK_BACK:%Y-%m-%dT%H:%M:00Z}/..",
        "parameter-name": ",".join(_QUANTITIES.values()),
    }
    return f"{STATIONS_URL}?{urlencode(query)}"


def read_stations(content: bytes) -> list[StationObservation]:
    """The latest report of every known station in a CoverageJSON answer.

    Many are listed twice, for their hourly and their ten-minute reports.
    """
    latest: dict[str, StationObservation] = {}
    for coverage in json.loads(content)["coverages"]:
        if coverage.get("metocean:wigosId") not in known_stations():
            continue
        found = _observation(coverage)
        if found is None:
            continue
        known = latest.get(found.station_name)
        if known is None or found.observed_at > known.observed_at:
            latest[found.station_name] = found
    return list(latest.values())


def _observation(coverage: Mapping[str, Any]) -> StationObservation | None:
    """The newest moment with a temperature. The other values are those of that moment."""
    station_id = coverage["metocean:wigosId"]
    axes = coverage["domain"]["axes"]
    moments = [datetime.fromisoformat(t) for t in axes["t"]["values"]]
    series = {field: _values(coverage["ranges"], name) for field, name in _QUANTITIES.items()}
    measured = [i for i, t in enumerate(series["temperature_c"]) if t is not None]
    if not measured:
        return None
    newest = max(measured, key=lambda i: moments[i])
    values = {
        field: values[newest] if newest < len(values) else None for field, values in series.items()
    }
    station = known_stations()[station_id]
    return StationObservation(
        station_id=station_id,
        station_name=str(station["name"]),
        lat=float(axes["y"]["values"][0]),
        lon=float(axes["x"]["values"][0]),
        height_m=float(station["height_m"]),
        distance_km=0.0,
        observed_at=moments[newest],
        # These stations do not say what the sky looks like.
        cloud_cover_octas=None,
        visibility_m=None,
        weather_code=None,
        **values,
    )


def _values(ranges: Mapping[str, Any], name: str) -> list[float | None]:
    """The series of one quantity; the height of a thermometer differs per station."""
    start, _, end = name.partition("*")
    for key in sorted(ranges):
        if key.startswith(start) and key.endswith(end):
            return [None if v is None else round(float(v), 1) for v in ranges[key]["values"]]
    return []


@cache
def known_stations() -> dict[str, dict[str, Any]]:
    text = Path(__file__).with_name("station_names.json").read_text(encoding="utf-8")
    stations: dict[str, dict[str, Any]] = json.loads(text)
    return stations


__all__ = [
    "LARGEST_ANSWER",
    "STATIONS_URL",
    "known_stations",
    "read_stations",
    "stations_url",
    "uk_stations_file",
]
