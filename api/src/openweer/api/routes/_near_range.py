"""The first days of the forecast: which model, and in Germany how two are mixed.

The Netherlands and Belgium have KNMI's HARMONIE and the UK the Met Office's models.

Measured at 15 German stations over June to August and November to December 2026,
with forecasts a day ahead: ICON-D2 has a smaller error in temperature than
HARMONIE (1.1 against 1.6 degrees in summer, 0.9 against 1.1 in winter), and the
average of both is best for the amount of rain, and in summer for the wind too.
"""

from __future__ import annotations

import asyncio
from dataclasses import dataclass, field

from openweer.api._germany import is_germany
from openweer.api.routes._open_meteo import (
    ECMWF_MODEL,
    FORECAST_DAYS,
    HARMONIE_DAYS,
    HARMONIE_MODEL,
    ICON_DAYS,
    ICON_MODEL,
    UKMO_DAYS,
    UKMO_MODEL,
    Series,
    at,
    fetch_model,
)
from openweer.tiler.radar_choice import is_uk_area

_AVERAGED = (
    "precipitation",
    "precipitation_sum",
    "windspeed_10m",
    "windspeed_10m_max",
    "windgusts_10m",
)
_FIRST_WET_CODE = 51
_WET_MM = 0.1

HARMONIE = "knmi-harmonie"
ICON = "dwd-icon"
UKMO = "ukmo"


@dataclass(frozen=True, slots=True)
class NearRange:
    """One section of the best forecast for the first days, and who made each entry."""

    series: Series = field(default_factory=dict)
    sources: tuple[str, ...] = ()

    def find(self, moment: str) -> int | None:
        times: list[str] = self.series.get("time") or []
        return times.index(moment) if moment in times else None


async def fetch_forecast(
    url: str, lat: float, lon: float, *, section: str, fields: str
) -> tuple[NearRange, Series | None]:
    """The first days, and ECMWF's section for all of them. None when that one failed."""

    async def ask(model: str, days: int) -> Series | None:
        data = await fetch_model(url, lat, lon, model, days, section=section, fields=fields)
        return None if data is None else data.get(section) or {}

    async def nothing() -> Series | None:
        return None

    if is_uk_area(lat, lon):
        ukmo, ecmwf = await asyncio.gather(
            ask(UKMO_MODEL, UKMO_DAYS), ask(ECMWF_MODEL, FORECAST_DAYS)
        )
        return only(UKMO, ukmo or {}), ecmwf

    harmonie, icon, ecmwf = await asyncio.gather(
        ask(HARMONIE_MODEL, HARMONIE_DAYS),
        ask(ICON_MODEL, ICON_DAYS) if is_germany(lat, lon) else nothing(),
        ask(ECMWF_MODEL, FORECAST_DAYS),
    )
    return combine(harmonie or {}, icon or {}), ecmwf


def only(source: str, series: Series) -> NearRange:
    """One model, without the last days for which it has no forecast."""
    times: list[str] = series.get("time") or []
    kept = [i for i in range(len(times)) if _has_forecast(series, i)]
    chosen: Series = {key: [values[i] for i in kept] for key, values in series.items()}
    return NearRange(chosen, (source,) * len(kept))


def combine(harmonie: Series, icon: Series) -> NearRange:
    """HARMONIE, or ICON-D2 with HARMONIE mixed in wherever ICON-D2 has a forecast."""
    by_time = {
        source: {t: i for i, t in enumerate(series.get("time") or []) if _has_forecast(series, i)}
        for source, series in ((HARMONIE, harmonie), (ICON, icon))
    }
    times = sorted(by_time[HARMONIE].keys() | by_time[ICON].keys())
    keys = (harmonie.keys() | icon.keys()) - {"time"}
    merged: Series = {"time": times} | {key: [] for key in keys}
    sources: list[str] = []
    for moment in times:
        h, i = by_time[HARMONIE].get(moment), by_time[ICON].get(moment)
        ours = {} if h is None else {k: harmonie[k][h] for k in keys if k in harmonie}
        german = {} if i is None else {k: icon[k][i] for k in keys if k in icon}
        entry = _mix(german, ours) if german and ours else german or ours
        for key in keys:
            merged[key].append(entry.get(key))
        names = [name for name, used in ((ICON, german), (HARMONIE, ours)) if used]
        sources.append("+".join(names))
    return NearRange(merged, tuple(sources))


def _has_forecast(series: Series, index: int) -> bool:
    """A model's last days are there, but empty."""
    temperatures = ("temperature_2m", "temperature_2m_max")
    return any(at(series, key, index, float) is not None for key in temperatures)


def _mix(icon: Series, harmonie: Series) -> Series:
    mixed = dict(icon)
    for key in _AVERAGED:
        a, b = icon.get(key), harmonie.get(key)
        if a is not None and b is not None:
            mixed[key] = round((a + b) / 2, 1)
    # Rain in the amount but not in the picture would contradict itself.
    rain = mixed.get("precipitation", mixed.get("precipitation_sum"))
    if rain is not None and rain >= _WET_MM and not _is_wet(icon) and _is_wet(harmonie):
        mixed["weathercode"] = harmonie["weathercode"]
    return mixed


def _is_wet(entry: Series) -> bool:
    code = entry.get("weathercode")
    return code is not None and code >= _FIRST_WET_CODE


__all__ = ["NearRange", "combine", "fetch_forecast"]
