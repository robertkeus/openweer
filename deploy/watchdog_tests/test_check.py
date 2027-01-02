"""Problems, remedies, what Claude may do, and when Claude hears about it."""

from __future__ import annotations

import unittest
from dataclasses import replace
from datetime import UTC, datetime, timedelta

from check import check, status
from measure import Service, Snapshot
from state import State

T0 = datetime(2027, 1, 2, 8, tzinfo=UTC)
SERVICES = tuple(
    Service(name, f"id-{name}", True, 100 + n, 10.0, 0)
    for n, name in enumerate(("api", "ingest", "tiler", "web", "caddy"))
)
FINE = Snapshot(SERVICES, 1700, 45.0, 0.0, 34.0, True, True)


def with_service(name: str, **changes: object) -> Snapshot:
    services = tuple(replace(s, **changes) if s.name == name else s for s in SERVICES)
    return replace(FINE, services=services)


class FakeClaude:
    def __init__(self, *, configured: bool = True, reachable: bool = True) -> None:
        self.configured, self.reachable = configured, reachable
        self.reports: list[dict[str, object]] = []

    def tell(self, report: dict[str, object]) -> bool:
        self.reports.append(report)
        return self.reachable


class CheckTest(unittest.TestCase):
    def setUp(self) -> None:
        self.state, self.claude, self.done = State(), FakeClaude(), []
        self.minute = 0

    def run_checks(
        self, snapshot: Snapshot, times: int = 1, requests: tuple[str, ...] = ()
    ) -> None:
        for _ in range(times):
            now = T0 + timedelta(minutes=self.minute)
            check(
                self.state, snapshot, now,
                requests=requests, perform=self.perform, claude=self.claude,
            )  # fmt: skip
            self.minute += 1

    def perform(self, action: str) -> bool:
        self.done.append(action)
        return True

    def test_nothing_happens_when_all_is_well(self) -> None:
        self.run_checks(FINE, times=10)
        self.assertEqual((self.done, self.claude.reports, self.state.problems), ([], [], {}))

    def test_a_full_service_restarts_after_three_checks_and_claude_hears_it_once(self) -> None:
        full = with_service("api", memory_mb=1100, memory_percent=85.0)
        self.run_checks(full, times=2)
        self.assertEqual(self.done, [])
        self.run_checks(full)
        self.assertEqual(self.done, ["restart-api"])
        self.run_checks(full, times=20)
        self.assertEqual(self.done, ["restart-api"])
        self.assertEqual(len(self.claude.reports), 1)
        report = self.claude.reports[0]
        self.assertIn("1100 MB", report["what_happened"]["api-memory"])
        self.assertEqual(report["actions_past_day"][0]["result"], "done")

    def test_a_short_peak_is_no_problem(self) -> None:
        full = with_service("api", memory_percent=95.0)
        for _ in range(5):
            self.run_checks(full, times=2)
            self.run_checks(FINE)
        self.assertEqual((self.done, self.claude.reports), ([], []))

    def test_tries_again_after_half_an_hour_and_tells_again_after_six(self) -> None:
        full = with_service("api", memory_percent=85.0)
        self.run_checks(full, times=34)
        self.assertEqual(self.done, ["restart-api"] * 2)
        self.run_checks(full, times=6 * 60)
        self.assertEqual(len(self.claude.reports), 2)

    def test_little_memory_on_the_server_restarts_the_largest_service(self) -> None:
        low = replace(with_service("tiler", memory_mb=900), memory_available_percent=5.0)
        self.run_checks(low, times=3)
        self.assertEqual(self.done, ["restart-tiler"])

    def test_restarts_only_what_does_not_answer(self) -> None:
        cases = {
            (False, True): "restart-api",
            (True, False): "restart-web",
            (False, False): "restart-caddy",
        }
        for (api, web), action in cases.items():
            with self.subTest(action=action):
                self.setUp()
                self.run_checks(replace(FINE, api_answers=api, web_answers=web), times=3)
                self.assertEqual(self.done, [action])

    def test_a_stopped_service_starts_again_and_a_full_disk_is_cleaned(self) -> None:
        self.run_checks(replace(with_service("ingest", running=False), disk_used_percent=93.0), 3)
        self.assertCountEqual(self.done, ["restart-ingest", "cleanup"])

    def test_a_crash_is_told_at_once(self) -> None:
        self.run_checks(FINE)
        self.run_checks(with_service("api", restarts=1), times=3)
        self.assertEqual(self.done, [])
        self.assertEqual(len(self.claude.reports), 1)
        self.assertIn("api-crashed", self.claude.reports[0]["what_happened"])

    def test_keeps_the_news_until_claude_can_be_reached(self) -> None:
        self.claude.reachable = False
        self.run_checks(FINE)
        self.run_checks(with_service("api", restarts=1), times=10)
        self.assertEqual(len(self.claude.reports), 1)
        self.claude.reachable = True
        self.run_checks(with_service("api", restarts=1), times=30)
        self.assertEqual(len(self.claude.reports), 2)

    def test_helps_without_claude_too(self) -> None:
        self.claude = FakeClaude(configured=False)
        self.run_checks(with_service("api", memory_percent=85.0), times=5)
        self.assertEqual((self.done, self.claude.reports), (["restart-api"], []))

    def test_claude_can_act_but_not_repeat_it_or_go_on_all_day(self) -> None:
        self.run_checks(FINE, requests=("restart-api",))
        self.run_checks(FINE, requests=("restart-api",))
        self.assertEqual(self.done, ["restart-api"])
        self.assertIn("refused", self.state.history[-1].result)
        for _ in range(8):
            self.minute += 31
            self.run_checks(FINE, requests=("restart-api",))
        self.assertEqual(len(self.done), 6)
        self.assertIn("a day", self.state.history[-1].result)

    def test_status_says_what_is_wrong_since_when(self) -> None:
        self.run_checks(replace(FINE, swap_used_percent=90.0), times=2)
        shown = status(self.state, FINE, T0, deploying=False)
        self.assertEqual(shown["problems"][0]["since"], T0.isoformat())
        self.assertNotIn("restart-caddy", shown["actions_possible"])


if __name__ == "__main__":
    unittest.main()
