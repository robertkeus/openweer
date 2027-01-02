"""python -m openweer.grids — make the grids that are missing, and stop."""

from __future__ import annotations

from openweer._logging import configure_logging
from openweer.grids.prepare import prepare
from openweer.settings import get_settings


def main() -> None:
    settings = get_settings()
    configure_logging(settings.log_level)
    prepare(settings.data_dir.resolve())


if __name__ == "__main__":
    main()
