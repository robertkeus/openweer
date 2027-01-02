"""Watches the server, every minute through openweer-watchdog.timer. Runs as root.

openweer-watchdog          one check
openweer-watchdog --look   show what it measures, change nothing
openweer-watchdog --test   send Claude a test message
"""

from __future__ import annotations

import json
import logging
import os
import sys
from datetime import UTC, datetime
from pathlib import Path

from actions import REMOTE_ACTIONS, perform
from check import check, status
from claude import Claude
from measure import deploying, measure
from rules import find_problems
from shared_folder import SharedFolder
from state import load, save


def main(arguments: list[str]) -> int:
    logging.basicConfig(level=logging.INFO, format="%(message)s", stream=sys.stdout)
    data_dir = Path(
        os.environ.get("DATA_DIR", "/var/lib/docker/volumes/openweer_openweer-data/_data")
    )
    state_dir = Path(os.environ.get("STATE_DIRECTORY", "/var/lib/openweer-watchdog"))
    state_file = state_dir / "state.json"
    site_host = os.environ.get("SITE_HOST", "openweer.nl")
    claude = Claude(
        os.environ.get("CLAUDE_ALARM_URL", ""), os.environ.get("CLAUDE_ALARM_TOKEN", "")
    )
    now = datetime.now(UTC)
    if arguments == ["--look"]:
        snapshot = measure(site_host, data_dir)
        print(json.dumps(status(load(state_file), snapshot, now, deploying=deploying()), indent=2))
        for problem in find_problems(snapshot, {}):
            print(f"{problem.text} -> {problem.remedy or 'report only'}")
        return 0
    if arguments == ["--test"]:
        return 0 if claude.tell({"test": "No problem, this only checks the connection."}) else 1
    if arguments:
        print(__doc__, file=sys.stderr)
        return 2

    state, shared, busy = load(state_file), SharedFolder(data_dir), deploying()
    snapshot = measure(site_host, data_dir)
    if busy or deploying():
        busy = True
        state.problems = {}
    else:
        requests = shared.take_requests(REMOTE_ACTIONS)
        check(state, snapshot, now, requests=requests, perform=perform, claude=claude)
    save(state_file, state)
    shared.write_status(status(state, snapshot, now, deploying=busy))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
