"""The folder the API shares with the watchdog on the server (deploy/watchdog).

The watchdog writes `ops/status.json` every minute and looks in `ops/requests`. A request
is an empty file named after one action, so nothing else can be asked for.
"""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from enum import StrEnum
from pathlib import Path
from typing import Any

from pydantic import BaseModel, ConfigDict

# A problem the watchdog did not solve in this time needs a person.
_LASTING = timedelta(minutes=30)
# It writes every minute; a deploy or a slow check can take a while.
_SILENT = timedelta(minutes=15)


class OpsAction(StrEnum):
    """The same list as REMOTE_ACTIONS in deploy/watchdog/actions.py."""

    RESTART_API = "restart-api"
    RESTART_INGEST = "restart-ingest"
    RESTART_TILER = "restart-tiler"
    RESTART_WEB = "restart-web"
    CLEANUP = "cleanup"


class _Problem(BaseModel):
    key: str
    text: str
    since: datetime
    checks: int


class OpsStatus(BaseModel):
    """What the watchdog wrote last. Measurements are passed on as they are."""

    model_config = ConfigDict(extra="ignore")

    at: datetime
    deploying: bool
    problems: list[_Problem]
    measurements: dict[str, Any]
    actions_past_day: list[dict[str, str]]
    actions_possible: list[str]


def read_status(data_dir: Path) -> OpsStatus | None:
    """None when there is no watchdog, as in development."""
    try:
        content = (data_dir / "ops" / "status.json").read_bytes()
    except FileNotFoundError:
        return None
    return OpsStatus.model_validate_json(content)


def request_action(data_dir: Path, action: OpsAction) -> bool:
    """Leave it for the next check, within a minute or so. False without a watchdog."""
    requests = data_dir / "ops" / "requests"
    if not requests.is_dir():
        return False
    (requests / action.value).touch()
    return True


def server_is_fine(status: OpsStatus | None, now: datetime | None = None) -> bool:
    """False for a problem that lasts, and for a watchdog that fell silent."""
    if status is None:
        return True
    now = now or datetime.now(UTC)
    return now - status.at <= _SILENT and all(now - p.since < _LASTING for p in status.problems)


__all__ = ["OpsAction", "OpsStatus", "read_status", "request_action", "server_is_fine"]
