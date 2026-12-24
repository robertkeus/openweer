"""GreenPT enrichment: generate a Dutch description + weather FAQ per event.

Only the descriptive copy is LLM-written — every fact shown on the page
(dates, venue, coordinates) comes from Wikidata. Enrichment is optional:
without a GreenPT key the pages publish facts-only.
"""

from __future__ import annotations

import json

import httpx

from openweer._logging import get_logger
from openweer.events.models import Event, FaqItem
from openweer.knmi._security import assert_greenpt_url
from openweer.settings import Settings

log = get_logger(__name__)

_GREENPT_URL = "https://api.greenpt.ai/v1/chat/completions"
_TIMEOUT = httpx.Timeout(60.0, connect=10.0)
_MAX_FAQ = 4

_SYSTEM_PROMPT = (
    "Je schrijft korte, feitelijke Nederlandse teksten voor weerpagina's van "
    "evenementen op OpenWeer.nl. Gebruik uitsluitend de aangeleverde feiten; "
    "verzin geen line-ups, bezoekersaantallen of historie. Antwoord met alleen "
    "geldige JSON, zonder markdown, in de vorm: "
    '{"description": "<2-3 alinea\'s>", '
    '"faq": [{"question": "...", "answer": "..."}, ...]} '
    "met 2 tot 3 faq-items over weer en voorbereiding (bijv. wat voor weer is "
    "typisch in die maand in die regio, wat neem je mee). Houd het nuchter."
)


def _user_prompt(event: Event) -> str:
    facts = {
        "naam": event.name,
        "soort": event.kind,
        "start": event.start_date.isoformat(),
        "einde": event.end_date.isoformat(),
        "locatie": event.venue_name,
        "gemeente": event.municipality,
        "website": event.website,
    }
    return "Feiten over het evenement:\n" + json.dumps(
        {k: v for k, v in facts.items() if v is not None}, ensure_ascii=False
    )


async def generate_description(
    event: Event, settings: Settings
) -> tuple[str, list[FaqItem]] | None:
    """One GreenPT call -> (description_nl, faq). None on any failure."""
    api_key = settings.require_greenpt_key()
    url = assert_greenpt_url(_GREENPT_URL)
    body = {
        "model": settings.greenpt_model,
        "stream": False,
        "messages": [
            {"role": "system", "content": _SYSTEM_PROMPT},
            {"role": "user", "content": _user_prompt(event)},
        ],
    }
    try:
        async with httpx.AsyncClient(timeout=_TIMEOUT) as client:
            resp = await client.post(
                url,
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                content=json.dumps(body),
            )
            resp.raise_for_status()
            content = resp.json()["choices"][0]["message"]["content"]
    except (httpx.HTTPError, KeyError, IndexError, TypeError, ValueError) as exc:
        log.warning("events.enrich.upstream_failed", slug=event.slug, error=type(exc).__name__)
        return None
    return parse_enrichment(content, slug=event.slug)


def parse_enrichment(content: str, *, slug: str) -> tuple[str, list[FaqItem]] | None:
    """Parse the model's JSON reply; tolerate code fences; None when unusable."""
    text = content.strip()
    if text.startswith("```"):
        text = text.strip("`")
        text = text.removeprefix("json").strip()
    try:
        payload = json.loads(text)
        description = str(payload["description"]).strip()
        faq = [FaqItem.model_validate(item) for item in payload.get("faq", [])][:_MAX_FAQ]
    except (json.JSONDecodeError, KeyError, TypeError, ValueError):
        log.warning("events.enrich.unparseable_reply", slug=slug)
        return None
    if not description:
        return None
    return description, faq
