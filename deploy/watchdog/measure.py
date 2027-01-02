"""How the server is doing right now: memory, swap, disk, services and the site itself."""

from __future__ import annotations

import json
import shutil
import subprocess
from dataclasses import dataclass
from pathlib import Path

from actions import PROJECT, SERVICES

_TIMEOUT_S = 30
_MB = 1024 * 1024


@dataclass(frozen=True, slots=True)
class Service:
    name: str
    container: str
    running: bool
    memory_mb: int
    memory_percent: float  # of its own limit
    restarts: int  # by Docker itself, after a crash or at the memory limit


@dataclass(frozen=True, slots=True)
class Snapshot:
    services: tuple[Service, ...]
    memory_available_mb: int
    memory_available_percent: float
    swap_used_percent: float
    disk_used_percent: float
    api_answers: bool
    web_answers: bool


def measure(site_host: str, disk: Path) -> Snapshot:
    memory = parse_meminfo(Path("/proc/meminfo").read_text(encoding="ascii"))
    total, available = memory["MemTotal"], memory["MemAvailable"]
    swap = memory["SwapTotal"]
    usage = shutil.disk_usage(disk)
    return Snapshot(
        services=_services(),
        memory_available_mb=available // 1024,
        memory_available_percent=round(100 * available / total, 1),
        swap_used_percent=round(100 * (swap - memory["SwapFree"]) / swap, 1) if swap else 0.0,
        disk_used_percent=round(100 * usage.used / (usage.used + usage.free), 1),
        api_answers=_answers(site_host, "/api/health"),
        web_answers=_answers(site_host, "/"),
    )


def deploying() -> bool:
    """A deploy restarts services and uses memory, so nothing is wrong then."""
    done = subprocess.run(
        ["systemctl", "show", "-p", "ActiveState", "--value", "openweer-autodeploy.service"],  # noqa: S607
        capture_output=True, text=True, check=False, timeout=_TIMEOUT_S,
    )  # fmt: skip
    return done.stdout.strip() in {"activating", "deactivating"}


def parse_meminfo(text: str) -> dict[str, int]:
    """/proc/meminfo in kB."""
    rows = (line.split(":", 1) for line in text.splitlines() if ":" in line)
    return {name: int(value.split()[0]) for name, value in rows}


def parse_stats(text: str) -> dict[str, tuple[int, float]]:
    """`docker stats` per container: MB in use, and percent of its limit."""
    found: dict[str, tuple[int, float]] = {}
    for line in filter(None, text.splitlines()):
        row = json.loads(line)
        used = row["MemUsage"].split("/")[0].strip()
        found[row["ID"]] = (_megabytes(used), float(row["MemPerc"].rstrip("%")))
    return found


def _megabytes(text: str) -> int:
    for unit, size in (("KiB", 1024), ("MiB", _MB), ("GiB", 1024 * _MB), ("B", 1)):
        if text.endswith(unit):
            return round(float(text.removesuffix(unit)) * size / _MB)
    raise ValueError(f"unexpected size: {text!r}")


def _services() -> tuple[Service, ...]:
    """Every service that has a container. One that is missing has no entry."""
    listed = _docker(
        "ps", "-a", "--no-trunc", "--filter", f"label=com.docker.compose.project={PROJECT}",
        "--format", '{{.ID}} {{.Label "com.docker.compose.service"}} {{.State}}',
    )  # fmt: skip
    rows = [line.split() for line in listed.splitlines() if line]
    rows = [row for row in rows if len(row) == 3 and row[1] in SERVICES]
    running = [container for container, _, state in rows if state == "running"]
    stats: dict[str, tuple[int, float]] = {}
    if running:
        shown = _docker("stats", "--no-stream", "--no-trunc", "--format", "json", *running)
        stats = parse_stats(shown)
    found = []
    for container, name, state in rows:
        memory_mb, percent = stats.get(container, (0, 0.0))
        restarts = int(_docker("inspect", "-f", "{{.RestartCount}}", container))
        found.append(
            Service(name, container[:12], state == "running", memory_mb, percent, restarts)
        )
    return tuple(sorted(found, key=lambda s: SERVICES.index(s.name)))


def _docker(*arguments: str) -> str:
    done = subprocess.run(  # noqa: S603 - fixed commands
        ["docker", *arguments],  # noqa: S607
        capture_output=True, text=True, check=True, timeout=_TIMEOUT_S,
    )  # fmt: skip
    return done.stdout


def _answers(host: str, path: str) -> bool:
    """Asks Caddy on this machine, so a problem at Cloudflare is not taken for ours."""
    done = subprocess.run(  # noqa: S603 - fixed commands
        ["curl", "-fsS", "-o", "/dev/null", "--max-time", "10",  # noqa: S607
         "--resolve", f"{host}:443:127.0.0.1", f"https://{host}{path}"],
        capture_output=True, check=False, timeout=_TIMEOUT_S,
    )  # fmt: skip
    return done.returncode == 0


__all__ = ["Service", "Snapshot", "deploying", "measure", "parse_meminfo", "parse_stats"]
