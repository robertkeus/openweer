"""Has the grids made as soon as a weather file is in, before anyone asks for them."""

from __future__ import annotations

import asyncio
import os
import sys
from dataclasses import dataclass
from pathlib import Path

from openweer._logging import get_logger
from openweer.grids.prepare import missing_grids

log = get_logger(__name__)

_LONGEST_S = 180.0


@dataclass(slots=True)
class GridLoop:
    """Looks often, and starts a process only when there is something to make."""

    data_dir: Path
    interval_s: float = 2.0
    after_failure_s: float = 60.0

    async def run(self) -> None:
        """Forever. Without it answers are slower, never wrong."""
        while True:
            try:
                fine = await self.tick()
            except Exception:
                log.exception("grids.tick_failed")
                fine = False
            await asyncio.sleep(self.interval_s if fine else self.after_failure_s)

    async def tick(self) -> bool:
        """False when the process failed, so that it is not started again at once."""
        if not await asyncio.to_thread(missing_grids, self.data_dir):
            return True
        process = await asyncio.create_subprocess_exec(
            sys.executable, "-m", "openweer.grids",
            env=os.environ | {"OPENWEER_DATA_DIR": str(self.data_dir)},
        )  # fmt: skip
        try:
            code = await asyncio.wait_for(process.wait(), _LONGEST_S)
        except BaseException:
            process.kill()
            await process.wait()
            raise
        if code != 0:
            log.error("grids.process_failed", code=code)
        return code == 0


__all__ = ["GridLoop"]
