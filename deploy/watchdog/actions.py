"""Everything the watchdog may do to the server. There is nothing outside this list."""

from __future__ import annotations

import logging
import subprocess

log = logging.getLogger("watchdog")

PROJECT = "openweer"
SERVICES = ("api", "ingest", "tiler", "web", "caddy")
CLEANUP = "cleanup"
_TIMEOUT_S = 90


def restart(service: str) -> str:
    return f"restart-{service}"


ACTIONS = (*(restart(service) for service in SERVICES), CLEANUP)
# What Claude may ask for. Not Caddy: the request itself comes in through it.
REMOTE_ACTIONS = tuple(action for action in ACTIONS if action != restart("caddy"))


def container_ids(service: str) -> list[str]:
    """Containers of one service, stopped ones too."""
    return _run(
        "docker", "ps", "-aq",
        "--filter", f"label=com.docker.compose.project={PROJECT}",
        "--filter", f"label=com.docker.compose.service={service}",
    ).split()  # fmt: skip


def perform(action: str) -> bool:
    """Do it, and say whether that worked."""
    if action not in ACTIONS:
        raise ValueError(f"unknown action: {action!r}")
    try:
        if action == CLEANUP:
            _run("systemctl", "start", "--no-block", "openweer-cleanup.service")
            return True
        ids = container_ids(action.removeprefix("restart-"))
        if ids:
            _run("docker", "restart", *ids)
        return bool(ids)
    except (OSError, subprocess.SubprocessError) as error:
        log.error("%s failed: %s", action, error)
        return False


def _run(*command: str) -> str:
    done = subprocess.run(  # noqa: S603 - fixed commands, never input from outside
        command, capture_output=True, text=True, check=True, timeout=_TIMEOUT_S
    )
    return done.stdout


__all__ = ["ACTIONS", "CLEANUP", "PROJECT", "REMOTE_ACTIONS", "SERVICES", "perform", "restart"]
