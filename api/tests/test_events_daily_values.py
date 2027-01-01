"""Daily values of the three weather services we take measurements from."""

from __future__ import annotations

from datetime import date

from openweer.events.daily_values import parse_dwd, parse_knmi, parse_rmi
from openweer.events.history import DayMeasured


def test_knmi_counts_in_tenths_and_marks_a_trace_of_rain() -> None:
    text = "# STN,YYYYMMDD,TX,RH\n260,20260627,  312,   -1\n260,20260628,  250,     \n"
    assert parse_knmi(text) == {date(2026, 6, 27): DayMeasured(31.2, 0.0)}


def test_dwd_leaves_out_days_with_a_missing_value() -> None:
    text = (
        "STATIONS_ID;MESS_DATUM;QN_3;QN_4; RSK;RSKF; TXK; TNK;eor\n"
        "        433;20261231;    1;    1;   2.7;   6;    8.9;    3.3;eor\n"
        "        433;20261230;    1;    1;-999;-999;    8.0;    3.0;eor\n"
        "        433;20261229;    1;    1;   0.0;   0;-999;    3.0;eor\n"
    )
    assert parse_dwd(text) == {date(2026, 12, 31): DayMeasured(8.9, 2.7)}


def test_rmi_reads_the_layer_in_any_order() -> None:
    text = (
        "FID,code,timestamp,precip_quantity,temp_max\n"
        "aws_1day.b,6447,2019-07-25T00:00:00,1.44,39.68\n"
        "aws_1day.a,6447,2019-07-24T00:00:00,,35.87\n"
    )
    assert parse_rmi(text) == {date(2019, 7, 25): DayMeasured(39.7, 1.44)}
