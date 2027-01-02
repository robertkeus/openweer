"""/api/ops and /api/health/server — who may see and ask what."""

from __future__ import annotations

import ast
import json
from collections.abc import AsyncIterator, Callable
from contextlib import asynccontextmanager
from datetime import UTC, datetime, timedelta
from pathlib import Path

import httpx
import pytest
from asgi_lifespan import LifespanManager
from pydantic import ValidationError

from openweer.api.app import create_app
from openweer.ops import OpsAction
from openweer.settings import Settings

KEY = "k" * 32
RIGHT = {"Authorization": f"Bearer {KEY}"}


@asynccontextmanager
async def _client(data_dir: Path, key: str = KEY) -> AsyncIterator[httpx.AsyncClient]:
    settings = Settings(_env_file=None, OPENWEER_DATA_DIR=data_dir, OPENWEER_OPS_KEY=key)  # type: ignore[call-arg]
    app = create_app(settings=settings)
    async with LifespanManager(app):
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
            yield client


@pytest.fixture
async def client(tmp_path: Path) -> AsyncIterator[httpx.AsyncClient]:
    async with _client(tmp_path) as client:
        yield client


@pytest.fixture
def watchdog(tmp_path: Path) -> Callable[..., None]:
    def write(*, checked: timedelta = timedelta(), problem_for: timedelta | None = None) -> None:
        now = datetime.now(UTC)
        problems = []
        if problem_for is not None:
            since = (now - problem_for).isoformat()
            problems = [{"key": "swap", "text": "swap is full", "since": since, "checks": 3}]
        (tmp_path / "ops" / "requests").mkdir(parents=True, exist_ok=True)
        status = {
            "at": (now - checked).isoformat(),
            "deploying": False,
            "problems": problems,
            "measurements": {"memory_available_mb": 1700},
            "actions_past_day": [],
            "actions_possible": ["cleanup"],
        }
        (tmp_path / "ops" / "status.json").write_text(json.dumps(status))

    return write


@pytest.mark.parametrize("sent", [{}, {"Authorization": "Bearer wrong"}, {"Authorization": KEY}])
async def test_without_the_key_there_is_nothing(
    client: httpx.AsyncClient, watchdog: Callable[..., None], tmp_path: Path, sent: dict[str, str]
) -> None:
    watchdog()
    assert (await client.get("/api/ops/status", headers=sent)).status_code == 404
    r = await client.post("/api/ops/actions", headers=sent, json={"action": "cleanup"})
    assert r.status_code == 404
    assert list((tmp_path / "ops" / "requests").iterdir()) == []


@pytest.mark.parametrize("sent", [{}, {"Authorization": "Bearer "}, {"Authorization": "Bearer"}])
async def test_an_empty_key_does_not_open_it(tmp_path: Path, sent: dict[str, str]) -> None:
    async with _client(tmp_path, key="") as client:
        assert (await client.get("/api/ops/status", headers=sent)).status_code == 404


def test_a_short_key_is_refused(tmp_path: Path) -> None:
    with pytest.raises(ValidationError, match="32 characters"):
        Settings(_env_file=None, OPENWEER_OPS_KEY="short")  # type: ignore[call-arg]


async def test_status_with_the_key(
    client: httpx.AsyncClient, watchdog: Callable[..., None]
) -> None:
    watchdog(problem_for=timedelta(minutes=5))
    r = await client.get("/api/ops/status", headers=RIGHT)
    assert r.status_code == 200
    assert r.headers["Cache-Control"] == "no-store"
    assert r.json()["measurements"] == {"memory_available_mb": 1700}
    assert r.json()["problems"][0]["key"] == "swap"


async def test_an_action_is_left_for_the_watchdog(
    client: httpx.AsyncClient, watchdog: Callable[..., None], tmp_path: Path
) -> None:
    watchdog()
    r = await client.post("/api/ops/actions", headers=RIGHT, json={"action": "restart-api"})
    assert r.status_code == 202
    assert [p.name for p in (tmp_path / "ops" / "requests").iterdir()] == ["restart-api"]


@pytest.mark.parametrize("action", ["restart-caddy", "../../x", "", None, "reboot"])
async def test_anything_else_is_refused(
    client: httpx.AsyncClient, watchdog: Callable[..., None], tmp_path: Path, action: str | None
) -> None:
    watchdog()
    r = await client.post("/api/ops/actions", headers=RIGHT, json={"action": action})
    assert r.status_code == 422
    assert list((tmp_path / "ops" / "requests").iterdir()) == []


async def test_says_so_without_a_watchdog(client: httpx.AsyncClient) -> None:
    assert (await client.get("/api/ops/status", headers=RIGHT)).status_code == 503
    r = await client.post("/api/ops/actions", headers=RIGHT, json={"action": "cleanup"})
    assert r.status_code == 503


async def test_it_is_not_in_the_public_docs(client: httpx.AsyncClient) -> None:
    assert "/api/ops" not in (await client.get("/api/openapi.json")).text


async def test_alarm_is_off_without_a_watchdog(client: httpx.AsyncClient) -> None:
    assert (await client.get("/api/health/server")).status_code == 200


@pytest.mark.parametrize(
    ("status", "code"),
    [
        ({}, 200),
        ({"problem_for": timedelta(minutes=10)}, 200),
        ({"problem_for": timedelta(minutes=31)}, 503),
        ({"checked": timedelta(minutes=20)}, 503),
    ],
)
async def test_alarm_for_what_lasts_and_for_silence(
    client: httpx.AsyncClient,
    watchdog: Callable[..., None],
    status: dict[str, timedelta],
    code: int,
) -> None:
    watchdog(**status)
    r = await client.get("/api/health/server")
    assert (r.status_code, r.json()) == (code, {"ok": code == 200})


def test_both_sides_know_the_same_actions() -> None:
    """The watchdog runs outside this package, so read its list instead of importing it."""
    source = Path(__file__).parents[2] / "deploy" / "watchdog" / "actions.py"
    services: tuple[str, ...] = ()
    for node in ast.parse(source.read_text()).body:
        if isinstance(node, ast.Assign) and ast.unparse(node.targets[0]) == "SERVICES":
            services = ast.literal_eval(node.value)
    assert services
    expected = {f"restart-{name}" for name in services if name != "caddy"} | {"cleanup"}
    assert {action.value for action in OpsAction} == expected
