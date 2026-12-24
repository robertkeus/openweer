"""Entry point: ``python -m openweer.events --once``.

Runs a single research cycle against the configured data dir — used for the
first seed, smoke tests, and manual refreshes. The recurring weekly loop
lives inside the ingest service.
"""

from __future__ import annotations

import argparse
import asyncio

from openweer._logging import configure_logging, get_logger
from openweer.events.repository import EventRepository
from openweer.events.worker import EventsResearchLoop
from openweer.settings import get_settings


async def amain(once: bool) -> None:
    settings = get_settings()
    configure_logging(settings.log_level)
    log = get_logger("openweer.events")
    repository = EventRepository.open(settings.data_dir / "events.db")
    loop = EventsResearchLoop(repository=repository, settings=settings)
    log.info("openweer.events.boot", data_dir=str(settings.data_dir), once=once)
    try:
        if once:
            await loop.run_once()
        else:
            await loop.run()
    finally:
        repository.close()


def main() -> None:
    parser = argparse.ArgumentParser(prog="python -m openweer.events")
    parser.add_argument("--once", action="store_true", help="run one research cycle and exit")
    args = parser.parse_args()
    try:
        asyncio.run(amain(once=args.once))
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
