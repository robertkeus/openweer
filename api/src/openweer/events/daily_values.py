"""Daily maximum temperature and rain, as three weather services publish them.

Pure: text in, days out. Days with a gap are left out. Only
``api/scripts/events.py`` downloads these files, never the site.
"""

from __future__ import annotations

import csv
import io
from collections.abc import Iterator, Mapping
from datetime import date

from openweer.events.history import DayMeasured

#: DWD writes this where a value is missing.
_DWD_MISSING = -999.0


def parse_knmi(text: str) -> dict[date, DayMeasured]:
    """STN,YYYYMMDD,TX,RH in tenths, under a header of lines with a #."""
    measured: dict[date, DayMeasured] = {}
    for line in text.splitlines():
        cells = [c.strip() for c in line.split(",")]
        if line.startswith("#") or len(cells) != 4 or not cells[2] or not cells[3]:
            continue
        # -1 stands for a trace of rain, less than 0.05 mm.
        rain = max(int(cells[3]), 0) / 10
        measured[date.fromisoformat(cells[1])] = DayMeasured(int(cells[2]) / 10, rain)
    return measured


def parse_dwd(text: str) -> dict[date, DayMeasured]:
    """A "produkt_klima_tag" file: TXK in degrees and RSK in mm."""
    measured: dict[date, DayMeasured] = {}
    for row in _rows(text, ";"):
        max_c, rain_mm = float(row["TXK"]), float(row["RSK"])
        if _DWD_MISSING not in (max_c, rain_mm):
            measured[date.fromisoformat(row["MESS_DATUM"])] = DayMeasured(max_c, rain_mm)
    return measured


def parse_rmi(text: str) -> dict[date, DayMeasured]:
    """The "aws_1day" layer of the Belgian service as CSV."""
    measured: dict[date, DayMeasured] = {}
    for row in _rows(text, ","):
        if row["temp_max"] and row["precip_quantity"]:
            day = date.fromisoformat(row["timestamp"][:10])
            rain = max(float(row["precip_quantity"]), 0.0)
            measured[day] = DayMeasured(round(float(row["temp_max"]), 1), rain)
    return measured


def _rows(text: str, delimiter: str) -> Iterator[Mapping[str, str]]:
    for row in csv.DictReader(io.StringIO(text), delimiter=delimiter):
        yield {key.strip(): (value or "").strip() for key, value in row.items() if key}
