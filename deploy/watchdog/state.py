"""What the watchdog remembers between two checks."""

from __future__ import annotations

import json
import logging
import os
from dataclasses import asdict, dataclass, field
from datetime import datetime, timedelta
from pathlib import Path

log = logging.getLogger("watchdog")

_KEEP = timedelta(days=1)


@dataclass(slots=True)
class Seen:
    """A problem that is there now."""

    text: str
    since: str
    checks: int = 0


@dataclass(slots=True)
class Done:
    """Something that was done, or refused."""

    at: str
    action: str
    by: str  # "watchdog" or "claude"
    result: str


@dataclass(slots=True)
class State:
    problems: dict[str, Seen] = field(default_factory=dict)
    history: list[Done] = field(default_factory=list)  # of the past day, oldest first
    told: dict[str, str] = field(default_factory=dict)  # problem: when Claude heard of it
    to_tell: dict[str, str] = field(default_factory=dict)  # problem: what to say
    last_try: str | None = None  # to reach Claude, when that failed
    restarts: dict[str, int] = field(default_factory=dict)  # per container

    def last_done(self, action: str) -> datetime | None:
        """When `action` was last carried out, whether it worked or not."""
        tried = [d for d in self.history if d.action == action and d.result in {"done", "failed"}]
        return datetime.fromisoformat(tried[-1].at) if tried else None

    def forget_old(self, now: datetime) -> None:
        oldest = now - _KEEP
        self.history = [d for d in self.history if datetime.fromisoformat(d.at) > oldest]
        self.told = {k: at for k, at in self.told.items() if datetime.fromisoformat(at) > oldest}


def load(path: Path) -> State:
    """A file that is missing or broken only means that we start afresh."""
    try:
        raw = json.loads(path.read_text(encoding="utf-8"))
        return State(
            problems={key: Seen(**seen) for key, seen in raw["problems"].items()},
            history=[Done(**done) for done in raw["history"]],
            told=raw["told"],
            to_tell=raw["to_tell"],
            last_try=raw["last_try"],
            restarts=raw["restarts"],
        )
    except FileNotFoundError:
        return State()
    except (OSError, ValueError, KeyError, TypeError, AttributeError):
        log.exception("could not read %s, starting afresh", path)
        return State()


def save(path: Path, state: State) -> None:
    partial = path.with_name(f"{path.name}.part")
    partial.write_text(json.dumps(asdict(state)), encoding="utf-8")
    os.replace(partial, path)


__all__ = ["Done", "Seen", "State", "load", "save"]
