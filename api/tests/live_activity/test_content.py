"""What the Live Activity shows, and how it reaches the phone."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta

from openweer.forecast.rain_2h import RainNowcast, RainSample
from openweer.live_activity.content import RainCard, rain_card
from openweer.live_activity.payload import end_payload, update_payload

START = datetime(2026, 12, 30, 13, 35, tzinfo=UTC)


def at(minutes: float) -> datetime:
    return START + timedelta(minutes=minutes)


def nowcast(values: list[float]) -> RainNowcast:
    values = values + [0.0] * (25 - len(values))
    return RainNowcast(
        lat=52.37,
        lon=4.89,
        analysis_at=START,
        samples=tuple(
            RainSample(minutes_ahead=i * 5, mm_per_h=mm, valid_at=at(i * 5))
            for i, mm in enumerate(values)
        ),
    )


def card(values: list[float], minutes: float = 0) -> RainCard:
    return rain_card(nowcast(values), at(minutes))


def test_a_shower_on_its_way() -> None:
    c = card([0, 0, 0, 1.5, 2, 0])
    assert (c.starts_at, c.stops_at, c.stale_at) == (at(15), at(25), at(25))
    assert c.intensities[:6] == (0, 0, 0, 1.5, 2, 0)
    assert len(c.intensities) == 25


def test_dry_has_no_rain_ahead() -> None:
    assert not card([0]).rain_ahead
    assert not card([0.05, 0.09]).rain_ahead


def test_a_shower_that_has_passed_does_not_count() -> None:
    assert card([2, 2, 0], minutes=9).rain_ahead
    assert not card([2, 2, 0], minutes=10).rain_ahead


def test_a_second_shower_keeps_the_activity() -> None:
    c = card([2, 0, 0, 0, 1, 0], minutes=5)
    assert (c.starts_at, c.stops_at) == (at(20), at(25))


def test_an_old_radar_image_has_nothing_ahead() -> None:
    c = card([2] * 25, minutes=125)
    assert not c.rain_ahead
    assert c.intensities == ()


def test_rain_past_the_forecast_goes_stale_at_its_end() -> None:
    c = card([2] * 25)
    assert c.stops_at is None
    assert c.stale_at == at(120)


def test_almost_rain_is_not_rounded_up_to_rain() -> None:
    c = card([0.096, 0.1, 80])
    assert c.intensities[:3] == (0.09, 0.1, 50)
    assert c.starts_at == at(5)


def test_words_stay_the_same_while_it_rains() -> None:
    rain = [2.0] * 10
    assert card(rain, 1).words(at(1)) == card(rain, 21).words(at(21))
    longer = [2.0] * 11
    assert card(longer, 21).words(at(21)) != card(rain, 21).words(at(21))


def test_dates_are_what_swift_reads() -> None:
    """JSONDecoder counts from 2001; a wrong date makes iOS drop the push without a word."""
    state = card([1, 0]).content_state()
    assert state["startsAt"] == 820330500.0
    assert datetime(2001, 1, 1, tzinfo=UTC) + timedelta(seconds=820330500) == START
    assert set(state) == {"intensities", "startsAt", "stopsAt", "analysisAt"}
    assert card([1] * 25).content_state()["stopsAt"] is None


def test_update_payload_uses_unix_time_for_the_system() -> None:
    aps = update_payload(card([1, 0]), at(2))["aps"]
    assert isinstance(aps, dict)
    assert aps["event"] == "update"
    assert aps["timestamp"] == int(at(2).timestamp())
    assert aps["stale-date"] == int(at(5).timestamp())


def test_end_payload_dismisses_at_once_with_a_state_ios_can_read() -> None:
    now = int(START.timestamp())
    assert end_payload(START) == {
        "aps": {
            "timestamp": now,
            "event": "end",
            "content-state": {
                "intensities": [],
                "startsAt": None,
                "stopsAt": None,
                "analysisAt": 820330500.0,
            },
            "dismissal-date": now,
        }
    }
