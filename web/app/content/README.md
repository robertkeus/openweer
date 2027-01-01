# Articles, cities and events: how we add them

The routine `openweer-weekly-events` follows this every week. By hand works the same way.
What still has to be written is in [PLANNING.md](PLANNING.md).

## What is where

| What                         | Where                                                       |
| ---------------------------- | ----------------------------------------------------------- |
| Articles in `/kennis`        | `kennis.server/<slug>/`, listed in `kennis.server/index.ts` |
| Words in `/kennis/begrippen` | `kennis.server/glossary/`                                   |
| Climate of the cities        | `city-climate.server/`                                      |
| Privacy, terms, docs         | `legal/privacy/`, `legal/terms/`, `docs/`                   |
| Events we checked ourselves  | `api/src/openweer/events/curated.json`                      |

The menu, the sitemap, `llms.txt`, `llms-full.txt` and schema.org follow from these files.
An article is live as soon as it is in `index.ts`.

## Languages

Dutch comes first; English, French and German are translations of it. Each article, page and the
glossary is a folder with `nl`, `en`, `fr` and `de` next to each other, and TypeScript complains
when one is missing. So a new article needs all four, and so does a change to a text.

- Write for someone who reads that language, not word for word. French says "vous", German "du".
- Same facts, numbers, links and sources as the Dutch text; `translations.test.ts` checks it.
  Explain a Dutch word or institute a reader abroad won't know, and don't add anything else.
- Links in the text are the Dutch path (`/kennis/ijzel`). The site adds the language.
- An event has one name in every language, in its own language (`name_lang`). Dutch events have
  Dutch texts only. Events in another country need their text in all four: Dutch in
  `description_nl` and `faq`, the others in `translations`.

The short texts of the site itself (buttons, labels, answers) are in `../i18n/texts/`.

## Rules for facts

- Every number comes from a page you opened yourself, and that page is in `sources`. KNMI first,
  then other institutes (RIVM, Rijkswaterstaat, WMO, IPCC). No blogs, no other weather sites.
- Do we calculate it ourselves from the data of KNMI, or of KMI for Belgium or DWD for Germany? Then the text says so.
  KMI wants its name right next to the figures.
- Say what is uncertain, and what a figure does not show.
- No made-up quotes, experts, reviews or experience. The author is OpenWeer.
- Never copy sentences. KNMI's texts are its own; only its data is CC BY 4.0.
- Safety advice (heat, thunder, ice) always links to the organisation that gives it.

## Writing an article

1. One question people really ask. Check that no article answers it already.
2. `answer`: 40 to 60 words that answer the question without the rest of the page.
3. Headings are questions. Short paragraphs, plain Dutch, "je".
4. A table where people compare; at least two questions and two sources.
5. `related`: articles that fit. Link to the new one from an older article too.
6. `title` 30 to 60 characters, `description` 110 to 160.
7. Translate it into `en.ts`, `fr.ts` and `de.ts`. The same lengths count there.
8. `published` and `updated` are real days. Change `updated` only when the facts or text change.

`content.test.ts` checks the lengths, links and sources.

## Adding an event

1. It belongs when it is mainly outdoors in the Netherlands, Belgium, Germany or the United
   Kingdom (`country`), open to everyone, and people search for it. Indoor events don't need a
   rain radar.
2. The date is on the organiser's own site, as exact days. That page is `source_url`, today is
   `checked_at`. Not announced yet? Then it goes in PLANNING.md, not on the site.
3. The slug has no year, so the address keeps its value: `pinkpop`, not `pinkpop-2027`.
   The name does have the year.
4. `description_nl` says what sets this event and this place apart. At least two questions
   that only fit this event. Don't reuse sentences from another event. An event outside the
   Netherlands also has the text in English, French and German, in `translations`.
5. National days have kind `national`. Days that move with Easter have an `easter_offset`.
6. In `api/`: `uv run python scripts/events.py history` adds the measurements of KNMI, DWD or
   the Belgian RMI (there are none for the United Kingdom), then
   `uv run python scripts/events.py check` must say 0 wrong.

An event that is over: put in the next edition once its date is official. Until then it stays as
it is; its page keeps working and leaves the list by itself.
Cancelled for good? Take it out of `curated.json` and note it in PLANNING.md.

## Checking

```bash
cd api && uv run ruff check . && uv run mypy src && uv run pytest
cd web && npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

Then start the API and the build next to each other, and check every page:

```bash
cd api && OPENWEER_DATA_DIR="$(mktemp -d)" uv run uvicorn --factory openweer.api.app:create_app --port 8077
cd web && OPENWEER_INTERNAL_API_URL=http://127.0.0.1:8077 PORT=3077 npm run start
cd web && npm run seo-check -- http://localhost:3077 --buiten
```

High and medium must both be 0. A page that is too much like another one needs text of its own,
never a lower limit in the check.
