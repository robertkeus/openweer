"""Answers per place, kept for a while and never more than a set number.

Without a limit every place anyone ever asked for stays in memory: an hourly
forecast is about 275 KB, so a few thousand places would fill the server.
"""

from __future__ import annotations

import time
from collections import OrderedDict
from collections.abc import Callable

Place = tuple[float, float]


class PlaceCache[T]:
    """The newest `keep` answers, each for `ttl_s` seconds."""

    def __init__(
        self, *, ttl_s: float, keep: int, clock: Callable[[], float] = time.monotonic
    ) -> None:
        self._ttl_s = ttl_s
        self._keep = keep
        self._clock = clock
        # Every answer lives equally long, so the oldest is always in front.
        self._answers: OrderedDict[Place, tuple[float, T]] = OrderedDict()

    def get(self, place: Place) -> T | None:
        self._drop_expired()
        found = self._answers.get(place)
        return None if found is None else found[1]

    def put(self, place: Place, answer: T) -> None:
        self._drop_expired()
        self._answers.pop(place, None)
        self._answers[place] = (self._clock() + self._ttl_s, answer)
        while len(self._answers) > self._keep:
            self._answers.popitem(last=False)

    def clear(self) -> None:
        self._answers.clear()

    def __len__(self) -> int:
        return len(self._answers)

    def _drop_expired(self) -> None:
        now = self._clock()
        while self._answers and next(iter(self._answers.values()))[0] <= now:
            self._answers.popitem(last=False)
