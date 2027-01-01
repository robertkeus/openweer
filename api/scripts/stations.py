"""The stations whose measurements we show next to events, and how to get them.

Everything is public and free to reuse with the name of the source:
KNMI   https://www.knmi.nl/kennis-en-datacentrum/achtergrond/data-ophalen-vanuit-een-script
DWD    https://opendata.dwd.de/climate_environment/CDC/observations_germany/climate/daily/kl/
RMI    https://opendata.meteo.be/ (the automatic stations, per day)
"""

from __future__ import annotations

import io
import math
import re
import zipfile
from dataclasses import dataclass
from datetime import date, timedelta

import httpx

from openweer.events.daily_values import parse_dwd, parse_knmi, parse_rmi
from openweer.events.history import YEARS, DayMeasured
from openweer.events.models import Country, MeasuredBy

_KNMI_URL = "https://www.daggegevens.knmi.nl/klimatologie/daggegevens"
_DWD_URL = "https://opendata.dwd.de/climate_environment/CDC/observations_germany/climate/daily/kl"
_RMI_URL = "https://opendata.meteo.be/service/aws/ows"


@dataclass(slots=True, frozen=True)
class Station:
    code: str
    name: str
    lat: float
    lon: float
    source: MeasuredBy


#: Stations with temperature and rain in every one of the last ten years. Germany has
#: far more: add the nearest complete one when an event comes in somewhere else.
STATIONS: dict[Country, tuple[Station, ...]] = {
    "nl": (
        Station("235", "De Kooy bij Den Helder", 52.928, 4.781, "KNMI"),
        Station("240", "Schiphol", 52.318, 4.790, "KNMI"),
        Station("249", "Berkhout", 52.644, 4.979, "KNMI"),
        Station("251", "Hoorn op Terschelling", 53.391, 5.346, "KNMI"),
        Station("260", "De Bilt", 52.100, 5.180, "KNMI"),
        Station("269", "Lelystad", 52.458, 5.520, "KNMI"),
        Station("270", "Leeuwarden", 53.224, 5.752, "KNMI"),
        Station("275", "Deelen", 52.056, 5.873, "KNMI"),
        Station("278", "Heino", 52.435, 6.259, "KNMI"),
        Station("279", "Hoogeveen", 52.750, 6.574, "KNMI"),
        Station("280", "Eelde", 53.125, 6.585, "KNMI"),
        Station("283", "Hupsel", 52.069, 6.657, "KNMI"),
        Station("290", "Twente", 52.274, 6.891, "KNMI"),
        Station("310", "Vlissingen", 51.442, 3.596, "KNMI"),
        Station("319", "Westdorpe", 51.226, 3.861, "KNMI"),
        Station("330", "Hoek van Holland", 51.992, 4.122, "KNMI"),
        Station("344", "Rotterdam", 51.962, 4.447, "KNMI"),
        Station("350", "Gilze-Rijen", 51.566, 4.936, "KNMI"),
        Station("356", "Herwijnen", 51.859, 5.146, "KNMI"),
        Station("370", "Eindhoven", 51.451, 5.377, "KNMI"),
        Station("375", "Volkel", 51.659, 5.707, "KNMI"),
        Station("377", "Ell", 51.198, 5.763, "KNMI"),
        Station("380", "Maastricht", 50.906, 5.762, "KNMI"),
        Station("391", "Arcen", 51.498, 6.197, "KNMI"),
    ),
    "be": (
        Station("6414", "Beitem", 50.904, 3.122, "RMI"),
        Station("6418", "Zeebrugge", 51.348, 3.202, "RMI"),
        Station("6438", "Stabroek", 51.325, 4.364, "RMI"),
        Station("6447", "Ukkel", 50.797, 4.358, "RMI"),
        Station("6439", "Sint-Katelijne-Waver", 51.075, 4.525, "RMI"),
        Station("6434", "Melle", 50.98, 3.816, "RMI"),
        Station("6459", "Ernage", 50.582, 4.689, "RMI"),
        Station("6464", "Retie", 51.221, 5.027, "RMI"),
        Station("6477", "Diepenbeek", 50.916, 5.45, "RMI"),
        Station("6455", "Dourbes", 50.096, 4.595, "RMI"),
        Station("6472", "Humain", 50.194, 5.255, "RMI"),
        Station("6494", "Mont Rigi", 50.511, 6.073, "RMI"),
        Station("6484", "Buzenol", 49.62, 5.587, "RMI"),
    ),
    "de": (
        Station("00433", "Berlin-Tempelhof", 52.468, 13.402, "DWD"),
        Station("01590", "Geldern-Walbeck", 51.494, 6.246, "DWD"),
        Station("01975", "Hamburg-Fuhlsbüttel", 53.633, 9.988, "DWD"),
        Station("02429", "Itzehoe", 53.99, 9.57, "DWD"),
        Station("02564", "Kiel-Holtenau", 54.378, 10.142, "DWD"),
        Station("02667", "Köln/Bonn", 50.865, 7.158, "DWD"),
        Station("03379", "München-Stadt", 48.163, 11.543, "DWD"),
        Station("03660", "Nürburg-Barweiler", 50.36, 6.87, "DWD"),
        Station("03668", "Nürnberg", 49.503, 11.055, "DWD"),
        Station("04275", "Rotenburg (Wümme)", 53.129, 9.34, "DWD"),
        Station("04928", "Stuttgart-Schnarrenberg", 48.828, 9.2, "DWD"),
    ),
}


def nearest_station(country: Country, lat: float, lon: float) -> Station | None:
    """The closest station in the country itself; None where we have none."""

    def distance(station: Station) -> float:
        return math.hypot(station.lat - lat, (station.lon - lon) * math.cos(math.radians(lat)))

    return min(STATIONS.get(country, ()), key=distance, default=None)


def fetch_measured(station: Station, today: date) -> dict[date, DayMeasured]:
    """Maximum temperature and rain per day; days with a gap are left out."""
    with httpx.Client(timeout=60.0) as client:
        if station.source == "KNMI":
            return _from_knmi(client, station, today)
        if station.source == "RMI":
            return _from_rmi(client, station)
        return _from_dwd(client, station)


def _from_knmi(client: httpx.Client, station: Station, today: date) -> dict[date, DayMeasured]:
    form = {
        "stns": station.code,
        "vars": "TX:RH",
        # One year more: New Year's Eve still has to come in the current one.
        "start": f"{today.year - YEARS - 1}0101",
        "end": f"{today - timedelta(days=1):%Y%m%d}",
    }
    return parse_knmi(client.post(_KNMI_URL, data=form).raise_for_status().text)


def _from_rmi(client: httpx.Client, station: Station) -> dict[date, DayMeasured]:
    query = {
        "service": "WFS",
        "version": "2.0.0",
        "request": "GetFeature",
        "typenames": "aws:aws_1day",
        "propertyName": "code,timestamp,precip_quantity,temp_max",
        "cql_filter": f"code={station.code}",
        "outputformat": "csv",
    }
    return parse_rmi(client.get(_RMI_URL, params=query).raise_for_status().text)


def _from_dwd(client: httpx.Client, station: Station) -> dict[date, DayMeasured]:
    """The checked years first, then the last year and a half."""
    files = client.get(f"{_DWD_URL}/historical/").raise_for_status().text
    checked = re.search(rf"tageswerte_KL_{station.code}_\d{{8}}_\d{{8}}_hist\.zip", files)
    if checked is None:
        raise ValueError(f"DWD has no daily values for station {station.code}")
    recent = f"{_DWD_URL}/recent/tageswerte_KL_{station.code}_akt.zip"
    return _unzip_dwd(client, recent) | _unzip_dwd(
        client, f"{_DWD_URL}/historical/{checked.group()}"
    )


def _unzip_dwd(client: httpx.Client, url: str) -> dict[date, DayMeasured]:
    with zipfile.ZipFile(io.BytesIO(client.get(url).raise_for_status().content)) as archive:
        name = next(n for n in archive.namelist() if n.startswith("produkt_klima_tag"))
        return parse_dwd(archive.read(name).decode("latin-1"))
