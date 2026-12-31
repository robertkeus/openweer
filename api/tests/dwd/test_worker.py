"""Fetching the radar file: no real network."""

from __future__ import annotations

from collections.abc import Callable
from datetime import UTC, datetime, timedelta
from pathlib import Path

import httpx
import pytest

from openweer.dwd.radar import RV_BASE_URL, rv_filename, rv_folder
from openweer.dwd.worker import DwdRadarLoop

NOW = datetime(2026, 12, 31, 10, 49, 30, tzinfo=UTC)
NEWEST = rv_filename(datetime(2026, 12, 31, 10, 45, tzinfo=UTC))
PREVIOUS = rv_filename(datetime(2026, 12, 31, 10, 40, tzinfo=UTC))


def _loop(data_dir: Path, answer: Callable[[httpx.Request], httpx.Response]) -> DwdRadarLoop:
    http = httpx.AsyncClient(transport=httpx.MockTransport(answer))
    return DwdRadarLoop(data_dir=data_dir, http=http, now=lambda: NOW)


async def test_fetches_the_newest_file_once(tmp_path: Path) -> None:
    asked: list[str] = []

    def answer(request: httpx.Request) -> httpx.Response:
        asked.append(str(request.url))
        return httpx.Response(200, content=b"radar")

    loop = _loop(tmp_path, answer)
    assert await loop.tick() == rv_folder(tmp_path) / NEWEST
    assert await loop.tick() is None
    assert asked == [f"{RV_BASE_URL}/{NEWEST}"]
    assert [p.name for p in rv_folder(tmp_path).iterdir()] == [NEWEST]


async def test_takes_the_previous_file_while_the_newest_is_not_out(tmp_path: Path) -> None:
    def answer(request: httpx.Request) -> httpx.Response:
        return httpx.Response(404 if request.url.path.endswith(NEWEST) else 200, content=b"x")

    assert await _loop(tmp_path, answer).tick() == rv_folder(tmp_path) / PREVIOUS


@pytest.mark.parametrize(
    "response",
    [
        httpx.Response(500),
        httpx.Response(302, headers={"location": "https://example.com/x"}),
        httpx.Response(200, headers={"content-length": "99"}, stream=httpx.ByteStream(b"cut")),
    ],
)
async def test_a_failed_download_leaves_nothing_behind(
    tmp_path: Path, response: httpx.Response
) -> None:
    with pytest.raises((httpx.HTTPError, ValueError)):
        await _loop(tmp_path, lambda _: response).tick()
    folder = rv_folder(tmp_path)
    assert not folder.exists() or list(folder.iterdir()) == []


async def test_clears_old_files(tmp_path: Path) -> None:
    folder = rv_folder(tmp_path)
    folder.mkdir(parents=True)
    old = folder / rv_filename(NOW - timedelta(hours=4))
    recent = folder / rv_filename(NOW - timedelta(hours=1))
    old.touch()
    recent.touch()
    await _loop(tmp_path, lambda _: httpx.Response(404)).tick()
    assert not old.exists()
    assert recent.exists()
