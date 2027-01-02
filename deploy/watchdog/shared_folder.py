"""The folder the API and the watchdog share: our status out, Claude's requests in.

The API owns the volume this folder is in, and the watchdog is root. So nothing here
follows a link, and of a request only the name counts: its content is never read.
"""

from __future__ import annotations

import json
import os
from collections.abc import Iterable, Iterator
from contextlib import contextmanager
from pathlib import Path

_FOLDER = os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW
_NEW_FILE = os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW


class SharedFolder:
    def __init__(self, data_dir: Path) -> None:
        self._data_dir = data_dir

    def write_status(self, status: dict[str, object]) -> None:
        with self._folder() as folder:
            _remove("status.part", folder)
            file = os.open("status.part", _NEW_FILE, 0o644, dir_fd=folder)
            with os.fdopen(file, "w", encoding="utf-8") as f:
                json.dump(status, f)
                os.fchmod(f.fileno(), 0o644)
            os.replace("status.part", "status.json", src_dir_fd=folder, dst_dir_fd=folder)

    def take_requests(self, allowed: Iterable[str]) -> list[str]:
        """The actions asked for since last time. Each is handed out once."""
        with self._folder() as folder, _open_folder("requests", folder) as requests:
            return [action for action in allowed if _remove(action, requests)]

    @contextmanager
    def _folder(self) -> Iterator[int]:
        """`ops` in the data folder. The API may only write in `ops/requests`."""
        with _open_folder(str(self._data_dir)) as data:
            _make("ops", data)
            with _open_folder("ops", data) as folder:
                if _make("requests", folder):
                    owner = os.fstat(data)
                    with _open_folder("requests", folder) as requests:
                        os.fchown(requests, owner.st_uid, owner.st_gid)
                yield folder


@contextmanager
def _open_folder(name: str, parent: int | None = None) -> Iterator[int]:
    folder = os.open(name, _FOLDER, dir_fd=parent)
    try:
        yield folder
    finally:
        os.close(folder)


def _make(name: str, parent: int) -> bool:
    try:
        os.mkdir(name, 0o755, dir_fd=parent)
    except FileExistsError:
        return False
    return True


def _remove(name: str, folder: int) -> bool:
    try:
        os.unlink(name, dir_fd=folder)
    except (FileNotFoundError, IsADirectoryError, PermissionError):
        return False
    return True


__all__ = ["SharedFolder"]
