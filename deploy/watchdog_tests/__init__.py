"""python3 -m unittest discover -s deploy -t deploy"""

import logging
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parents[1] / "watchdog"))
logging.getLogger("watchdog").addHandler(logging.NullHandler())
