"""One check: see what is wrong, help, do what Claude asked for, and report."""

from __future__ import annotations

import logging
from collections.abc import Callable, Iterable
from dataclasses import asdict
from datetime import datetime, timedelta
from typing import Protocol

from actions import REMOTE_ACTIONS
from measure import Snapshot
from rules import Problem, find_problems
from state import Done, Seen, State

log = logging.getLogger("watchdog")

# The same action does not help twice in a row; after this it may be tried again.
SAME_ACTION_AFTER = timedelta(minutes=30)
TELL_AGAIN_AFTER = timedelta(hours=6)
RETRY_CLAUDE_AFTER = timedelta(minutes=15)
REMOTE_ACTIONS_A_DAY = 6


class Listener(Protocol):
    @property
    def configured(self) -> bool: ...
    def tell(self, report: dict[str, object]) -> bool: ...


def check(
    state: State,
    snapshot: Snapshot,
    now: datetime,
    *,
    requests: Iterable[str],
    perform: Callable[[str], bool],
    claude: Listener,
) -> None:
    """Updates `state`. Not for use during a deploy, when services stop on purpose."""
    state.forget_old(now)
    lasting = _remember(state, find_problems(snapshot, state.restarts), now)
    state.restarts = {s.container: s.restarts for s in snapshot.services}
    for action in requests:
        _do_for_claude(state, action, now, perform)
    for problem in lasting:
        _help(state, problem, now, perform)
        told = state.told.get(problem.key)
        if told is None or now - datetime.fromisoformat(told) >= TELL_AGAIN_AFTER:
            state.to_tell[problem.key] = problem.text
    _tell(state, snapshot, now, claude)


def status(
    state: State, snapshot: Snapshot, now: datetime, *, deploying: bool
) -> dict[str, object]:
    """What the API may show to who has the key: numbers, and nothing about visitors."""
    return {
        "at": now.isoformat(),
        "deploying": deploying,
        "problems": [{"key": key, **asdict(seen)} for key, seen in state.problems.items()],
        "measurements": asdict(snapshot),
        "actions_past_day": [asdict(done) for done in state.history],
        "actions_possible": list(REMOTE_ACTIONS),
    }


def _remember(state: State, found: list[Problem], now: datetime) -> list[Problem]:
    """Keeps how long each problem is there. Returns those that are there long enough."""
    before, state.problems = state.problems, {}
    for problem in found:
        seen = before.get(problem.key) or Seen(problem.text, since=now.isoformat())
        seen.text, seen.checks = problem.text, seen.checks + 1
        state.problems[problem.key] = seen
    return [p for p in found if state.problems[p.key].checks >= p.patience]


def _help(state: State, problem: Problem, now: datetime, perform: Callable[[str], bool]) -> None:
    if problem.remedy is None or _too_soon(state, problem.remedy, now):
        return
    log.warning("%s, so: %s", problem.text, problem.remedy)
    _do(state, problem.remedy, "watchdog", now, perform)


def _do_for_claude(
    state: State, action: str, now: datetime, perform: Callable[[str], bool]
) -> None:
    asked = [d for d in state.history if d.by == "claude" and d.result in {"done", "failed"}]
    if _too_soon(state, action, now):
        refusal = f"refused: done less than {SAME_ACTION_AFTER.seconds // 60} minutes ago"
    elif len(asked) >= REMOTE_ACTIONS_A_DAY:
        refusal = f"refused: {REMOTE_ACTIONS_A_DAY} actions a day is the most"
    else:
        _do(state, action, "claude", now, perform)
        return
    log.warning("Claude asked for %s, %s", action, refusal)
    state.history.append(Done(now.isoformat(), action, "claude", refusal))


def _do(
    state: State, action: str, by: str, now: datetime, perform: Callable[[str], bool]
) -> None:
    result = "done" if perform(action) else "failed"
    log.warning("%s for %s: %s", action, by, result)
    state.history.append(Done(now.isoformat(), action, by, result))


def _too_soon(state: State, action: str, now: datetime) -> bool:
    last = state.last_done(action)
    return last is not None and now - last < SAME_ACTION_AFTER


def _tell(state: State, snapshot: Snapshot, now: datetime, claude: Listener) -> None:
    """All news in one message. It waits here when Claude can't be reached."""
    if not claude.configured:
        state.to_tell.clear()
        return
    if not state.to_tell:
        return
    if state.last_try and now - datetime.fromisoformat(state.last_try) < RETRY_CLAUDE_AFTER:
        return
    report = {"what_happened": state.to_tell} | status(state, snapshot, now, deploying=False)
    if claude.tell(report):
        state.told |= dict.fromkeys(state.to_tell, now.isoformat())
        state.to_tell, state.last_try = {}, None
    else:
        state.last_try = now.isoformat()


__all__ = ["check", "status"]
