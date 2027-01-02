"""Reading Docker's answers, the shared folder, the saved state and the webhook."""

from __future__ import annotations

import io
import json
import tempfile
import unittest
import urllib.error
from datetime import UTC, datetime
from pathlib import Path
from unittest import mock

from actions import perform
from claude import ADDRESS, Claude
from measure import parse_meminfo, parse_stats
from shared_folder import SharedFolder
from state import Done, Seen, State, load, save


class ParseTest(unittest.TestCase):
    def test_docker_stats(self) -> None:
        text = (
            '{"ID":"a","MemUsage":"464.2MiB / 1.27GiB","MemPerc":"35.70%"}\n'
            '{"ID":"b","MemUsage":"1.5GiB / 3.725GiB","MemPerc":"40.1%"}\n'
            '{"ID":"c","MemUsage":"0B / 0B","MemPerc":"0.00%"}\n'
        )
        self.assertEqual(parse_stats(text), {"a": (464, 35.7), "b": (1536, 40.1), "c": (0, 0.0)})

    def test_meminfo(self) -> None:
        text = "MemTotal:  3905536 kB\nMemAvailable: 1763328 kB\nHugePages_Total: 0\n"
        self.assertEqual(parse_meminfo(text)["MemAvailable"], 1763328)


class ActionsTest(unittest.TestCase):
    def test_only_what_is_on_the_list(self) -> None:
        for action in ("restart-postgres", "restart-api; reboot", "rm", ""):
            with self.subTest(action=action), self.assertRaises(ValueError):
                perform(action)


class FolderTest(unittest.TestCase):
    def setUp(self) -> None:
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.data = Path(folder.name).resolve()


class SharedFolderTest(FolderTest):
    def test_status_out_and_each_request_in_once(self) -> None:
        shared = SharedFolder(self.data)
        shared.write_status({"at": "now"})
        self.assertEqual(json.loads((self.data / "ops/status.json").read_text()), {"at": "now"})
        (self.data / "ops/requests/cleanup").touch()
        (self.data / "ops/requests/restart-caddy").touch()
        self.assertEqual(shared.take_requests(["cleanup", "restart-api"]), ["cleanup"])
        self.assertEqual(shared.take_requests(["cleanup", "restart-api"]), [])

    def test_does_not_follow_links(self) -> None:
        target = self.data / "elsewhere"
        target.mkdir()
        (self.data / "ops").symlink_to(target)
        with self.assertRaises(OSError):
            SharedFolder(self.data).write_status({})
        (self.data / "ops").unlink()
        SharedFolder(self.data).write_status({})
        secret = target / "secret"
        secret.write_text("keep")
        for name in ("status.json", "status.part"):
            (self.data / "ops" / name).unlink(missing_ok=True)
            (self.data / "ops" / name).symlink_to(secret)
        SharedFolder(self.data).write_status({"at": "now"})
        self.assertEqual(secret.read_text(), "keep")
        self.assertFalse((self.data / "ops/status.json").is_symlink())


class StateTest(FolderTest):
    def test_comes_back_as_it_was(self) -> None:
        at = datetime(2027, 1, 2, tzinfo=UTC).isoformat()
        state = State({"swap": Seen("full", at, 2)}, [Done(at, "cleanup", "claude", "done")])
        save(self.data / "state.json", state)
        self.assertEqual(load(self.data / "state.json"), state)

    def test_a_missing_or_broken_file_starts_afresh(self) -> None:
        self.assertEqual(load(self.data / "none.json"), State())
        (self.data / "broken.json").write_text('{"problems": []}')
        with self.assertLogs("watchdog"):
            self.assertEqual(load(self.data / "broken.json"), State())


class ClaudeTest(unittest.TestCase):
    def tell(self, url: str, **answer: object) -> tuple[bool, mock.Mock]:
        with mock.patch("urllib.request.OpenerDirector.open", **answer) as sent:
            return Claude(url, "secret").tell({"swap": "full"}), sent

    def test_sends_the_report_with_the_token(self) -> None:
        reply = io.BytesIO(b'{"claude_code_session_url": "https://claude.ai/code/x"}')
        with self.assertLogs("watchdog") as logged:
            worked, sent = self.tell(f"{ADDRESS}trig_1/fire", return_value=reply)
        self.assertTrue(worked)
        request = sent.call_args.args[0]
        self.assertEqual(request.get_header("Authorization"), "Bearer secret")
        self.assertEqual(json.loads(json.loads(request.data)["text"]), {"swap": "full"})
        self.assertNotIn("secret", "".join(logged.output) + repr(Claude("u", "secret")))

    def test_says_so_when_it_fails(self) -> None:
        errors = (
            urllib.error.HTTPError("u", 429, "", None, None),  # type: ignore[arg-type]
            TimeoutError(),
        )
        for error in errors:
            with self.subTest(error=error), self.assertLogs("watchdog"):
                self.assertFalse(self.tell(f"{ADDRESS}trig_1/fire", side_effect=error)[0])

    def test_never_sends_the_token_elsewhere(self) -> None:
        with self.assertLogs("watchdog"):
            worked, sent = self.tell("https://example.com/fire")
        self.assertFalse(worked)
        sent.assert_not_called()


if __name__ == "__main__":
    unittest.main()
