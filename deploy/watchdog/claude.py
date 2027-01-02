"""Wakes Claude: starts its cloud task with a report. Without an address this is off.

https://platform.claude.com/docs/en/api/claude-code/routines-fire
"""

from __future__ import annotations

import json
import logging
import urllib.error
import urllib.request
from dataclasses import dataclass, field
from http.client import HTTPException

log = logging.getLogger("watchdog")

ADDRESS = "https://api.anthropic.com/v1/claude_code/routines/"
_LONGEST = 60_000  # characters; the service takes 65,536
_TIMEOUT_S = 30


class _NoRedirects(urllib.request.HTTPRedirectHandler):
    """The token goes to Anthropic and nowhere else."""

    def redirect_request(self, *_: object) -> None:
        return None


@dataclass(frozen=True, slots=True)
class Claude:
    url: str
    token: str = field(repr=False)

    @property
    def configured(self) -> bool:
        return bool(self.url and self.token)

    def tell(self, report: dict[str, object]) -> bool:
        """True once the task has started. It runs on its own after that."""
        if not self.url.startswith(ADDRESS):
            log.error("CLAUDE_ALARM_URL is not an address of a Claude task")
            return False
        request = urllib.request.Request(  # noqa: S310 - checked above
            self.url,
            data=json.dumps({"text": json.dumps(report, indent=1)[:_LONGEST]}).encode(),
            headers={
                "Authorization": f"Bearer {self.token}",
                "Content-Type": "application/json",
                "anthropic-version": "2023-06-01",
                "User-Agent": "openweer-watchdog",
            },
        )
        try:
            opener = urllib.request.build_opener(_NoRedirects)
            with opener.open(request, timeout=_TIMEOUT_S) as response:
                answer = json.load(response)
        except urllib.error.HTTPError as error:
            log.error("Claude could not be reached: HTTP %s", error.code)
            return False
        except (OSError, HTTPException, ValueError) as error:
            log.error("Claude could not be reached: %s", type(error).__name__)
            return False
        log.info("Claude is looking into it: %s", answer.get("claude_code_session_url"))
        return True


__all__ = ["ADDRESS", "Claude"]
