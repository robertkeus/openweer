"""Which model makes the first days, and the border that decides it."""

from __future__ import annotations

import pytest

from openweer.api._germany import is_germany
from openweer.api.routes._near_range import combine

_HOURS = ["2026-12-31T10:00", "2026-12-31T11:00", "2026-12-31T12:00"]
_HARMONIE = {
    "time": _HOURS,
    "temperature_2m": [4.0, 5.0, 6.0],
    "precipitation": [1.0, 0.4, 0.0],
    "windspeed_10m": [10.0, 20.0, 30.0],
    "weathercode": [61, 61, 3],
}
_ICON = {
    "time": _HOURS,
    "temperature_2m": [2.0, 3.0, None],
    "precipitation": [2.0, 0.0, None],
    "windspeed_10m": [20.0, 20.0, None],
    "weathercode": [63, 3, None],
}


def test_mixes_both_models_and_goes_on_with_harmonie() -> None:
    near = combine(_HARMONIE, _ICON)
    assert near.series["temperature_2m"] == [2.0, 3.0, 6.0]
    assert near.series["precipitation"] == [1.5, 0.2, 0.0]
    assert near.series["windspeed_10m"] == [15.0, 20.0, 30.0]
    # The second hour has rain, so its picture is the rainy one.
    assert near.series["weathercode"] == [63, 61, 3]
    assert near.sources == ("dwd-icon+knmi-harmonie",) * 2 + ("knmi-harmonie",)


def test_one_model_is_enough() -> None:
    assert combine(_HARMONIE, {}).sources == ("knmi-harmonie",) * 3
    near = combine({}, _ICON)
    assert near.sources == ("dwd-icon",) * 2
    assert near.series["precipitation"] == [2.0, 0.0]
    assert near.find(_HOURS[2]) is None
    assert combine({}, {}).find(_HOURS[0]) is None


@pytest.mark.parametrize(
    "lat, lon",
    [
        (52.52, 13.4),  # Berlin
        (48.14, 11.58),  # Munich
        (50.94, 6.96),  # Cologne, inside KNMI's radar area
        (50.78, 6.08),  # Aachen
        (51.84, 6.61),  # Bocholt
        (53.37, 7.21),  # Emden
        (54.9, 8.3),  # Sylt
    ],
)
def test_germany(lat: float, lon: float) -> None:
    assert is_germany(lat, lon)


@pytest.mark.parametrize(
    "lat, lon",
    [
        (52.37, 4.89),  # Amsterdam
        (51.97, 6.72),  # Winterswijk
        (52.24, 7.03),  # Overdinkel
        (53.18, 7.21),  # Bad Nieuweschans
        (50.77, 6.02),  # Vaals
        (51.37, 6.17),  # Venlo
        (50.28, 6.13),  # Sankt Vith
        (53.75, 6.0),  # the North Sea
    ],
)
def test_not_germany(lat: float, lon: float) -> None:
    assert not is_germany(lat, lon)
