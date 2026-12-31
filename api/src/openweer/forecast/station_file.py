"""The latest measurements of one country's weather stations, kept in one JSON file."""

from __future__ import annotations

import json
import math
import os
from collections.abc import Iterable
from dataclasses import asdict
from datetime import datetime, timedelta
from pathlib import Path

from openweer.forecast.observations import StationObservation, haversine_km

# On a mountain top it can be 15 degrees colder than in the village below.
_HIGHEST_M = 1000.0
_OLDEST = timedelta(hours=2)


def write_stations(path: Path, observations: Iterable[StationObservation]) -> int:
    rows = [asdict(o) | {"observed_at": o.observed_at.isoformat()} for o in observations]
    path.parent.mkdir(parents=True, exist_ok=True)
    partial = path.with_name(f"{path.name}.{os.getpid()}.part")
    partial.write_text(json.dumps(rows, ensure_ascii=False), encoding="utf-8")
    os.replace(partial, path)
    return len(rows)


def nearest_in_file(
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


__all__ = ["nearest_in_file", "write_stations"]
