"""What counts as a problem, and what helps against it. No side effects here."""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass

from actions import CLEANUP, SERVICES, restart
from measure import Snapshot

SERVICE_MEMORY_PERCENT = 80.0  # of its limit in docker-compose.yml
LEAST_AVAILABLE_PERCENT = 8.0
SWAP_PERCENT = 80.0
DISK_PERCENT = 90.0


@dataclass(frozen=True, slots=True)
class Problem:
    key: str
    text: str
    remedy: str | None = None
    # Checks in a row, one per minute, before anything is done. A peak is no problem.
    patience: int = 3


def find_problems(now: Snapshot, restarts_before: Mapping[str, int]) -> list[Problem]:
    """`restarts_before` is the restart count per container at the previous check."""
    found = _stopped(now) + _memory(now) + _site(now)
    for service in now.services:
        before = restarts_before.get(service.container)
        if before is not None and service.restarts > before:
            text = f"{service.name} stopped by itself and Docker started it again"
            found.append(Problem(f"{service.name}-crashed", text, patience=1))
    if now.swap_used_percent >= SWAP_PERCENT:
        found.append(Problem("swap", f"swap is {now.swap_used_percent} % full"))
    if now.disk_used_percent >= DISK_PERCENT:
        found.append(Problem("disk", f"the disk is {now.disk_used_percent} % full", CLEANUP))
    return found


def _stopped(now: Snapshot) -> list[Problem]:
    running = {s.name for s in now.services if s.running}
    return [
        Problem(f"{name}-stopped", f"{name} is not running", restart(name))
        for name in SERVICES
        if name not in running
    ]


def _memory(now: Snapshot) -> list[Problem]:
    full = [s for s in now.services if s.memory_percent >= SERVICE_MEMORY_PERCENT]
    found = [
        Problem(
            f"{s.name}-memory",
            f"{s.name} uses {s.memory_mb} MB, {s.memory_percent} % of its limit",
            restart(s.name),
        )
        for s in full
    ]
    # With a service near its own limit, that one is the cause and its restart helps.
    if now.memory_available_percent < LEAST_AVAILABLE_PERCENT and not full:
        largest = max(now.services, key=lambda s: s.memory_mb, default=None)
        text = f"only {now.memory_available_mb} MB of memory is available on the server"
        found.append(Problem("server-memory", text, restart(largest.name) if largest else None))
    return found


def _site(now: Snapshot) -> list[Problem]:
    if now.api_answers and now.web_answers:
        return []
    if not now.api_answers and not now.web_answers:
        return [Problem("site-down", "neither the site nor the API answers", restart("caddy"))]
    name = "web" if now.api_answers else "api"
    return [Problem(f"{name}-down", f"{name} runs but does not answer", restart(name))]


__all__ = ["Problem", "find_problems"]
