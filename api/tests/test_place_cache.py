"""`PlaceCache` — answers go when they are old, and when there are too many."""

from __future__ import annotations

from openweer.api.routes._place_cache import PlaceCache

UTRECHT, BERLIN, LONDON = (52.09, 5.12), (52.52, 13.41), (51.51, -0.13)


class _Clock:
    now = 0.0

    def __call__(self) -> float:
        return self.now


def _cache(clock: _Clock, keep: int = 10) -> PlaceCache[str]:
    return PlaceCache(ttl_s=60, keep=keep, clock=clock)


def test_gives_the_answer_until_it_expires() -> None:
    clock = _Clock()
    cache = _cache(clock)
    cache.put(UTRECHT, "rain")
    clock.now = 59.9
    assert cache.get(UTRECHT) == "rain"
    assert cache.get(BERLIN) is None
    clock.now = 60
    assert cache.get(UTRECHT) is None


def test_an_expired_answer_leaves_memory_when_another_place_is_asked_for() -> None:
    clock = _Clock()
    cache = _cache(clock)
    cache.put(UTRECHT, "rain")
    clock.now = 61
    cache.put(BERLIN, "dry")
    assert len(cache) == 1


def test_the_oldest_goes_when_there_are_too_many() -> None:
    cache = _cache(_Clock(), keep=2)
    for place in (UTRECHT, BERLIN, LONDON):
        cache.put(place, "dry")
    assert cache.get(UTRECHT) is None
    assert cache.get(BERLIN) == cache.get(LONDON) == "dry"


def test_a_new_answer_replaces_the_old_one_and_counts_as_newest() -> None:
    clock = _Clock()
    cache = _cache(clock, keep=2)
    cache.put(UTRECHT, "rain")
    cache.put(BERLIN, "dry")
    clock.now = 30
    cache.put(UTRECHT, "dry")
    clock.now = 70
    assert cache.get(UTRECHT) == "dry"
    assert cache.get(BERLIN) is None
