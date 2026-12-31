/** Privacy, terms and docs say the same in every language. */

import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { docsTexts } from "~/content/docs";
import { LanguageContext } from "~/i18n/LanguageContext";
import { LANGUAGES, type Lang, type Texts } from "~/i18n/languages";
import { barePath } from "~/i18n/paths";
import type { LegalText } from "./legal-text";
import { privacyTexts } from "./privacy";
import { termsTexts } from "./terms";

const PAGES: [string, Texts<LegalText>][] = [
  ["privacy", privacyTexts],
  ["terms", termsTexts],
  ["docs", docsTexts],
];
const TRANSLATIONS = LANGUAGES.filter((lang) => lang !== "nl");

/** The page without its last clause: a summary in Dutch, a note in the others. */
function shapeOf(text: LegalText, lang: Lang, page: string) {
  const { clauses } = text;
  const same =
    page === "docs" && lang !== "nl" ? clauses : clauses.slice(0, -1);
  return same.map(({ body }) => {
    const { container, unmount } = render(
      <LanguageContext value={lang}>
        <MemoryRouter>{body}</MemoryRouter>
      </LanguageContext>,
    );
    const count = (tag: string) => container.querySelectorAll(tag).length;
    const shape = {
      blocks: ["h3", "li", "p", "strong"].map(count),
      code: [...container.querySelectorAll("code")].map((c) => c.textContent),
      links: [...container.querySelectorAll("a")].map((a) =>
        // The same page in another language: "?hl=nl", "deed.nl", "/nl".
        barePath(a.getAttribute("href") ?? "").replace(
          /(hl=|deed\.|meteo\.be\/)[a-z]{2}$/,
          "$1",
        ),
      ),
    };
    unmount();
    return shape;
  });
}

describe.each(PAGES)("%s", (page, texts) => {
  it.each(TRANSLATIONS)("is a full translation in %s", (lang) => {
    expect(shapeOf(texts[lang], lang, page)).toEqual(
      shapeOf(texts.nl, "nl", page),
    );
  });

  it.each(LANGUAGES)("fits in a search result in %s", (lang) => {
    const { title, description } = texts[lang].meta;
    expect(title.length).toBeGreaterThanOrEqual(30);
    expect(title.length).toBeLessThanOrEqual(60);
    expect(description.length).toBeGreaterThanOrEqual(110);
    expect(description.length).toBeLessThanOrEqual(160);
  });
});

describe.each(PAGES.slice(0, 2))("%s", (page, texts) => {
  it.each(TRANSLATIONS)("says in %s that the Dutch text counts", (lang) => {
    const { container } = render(<>{texts[lang].clauses.at(-1)?.body}</>);
    const link = container.querySelector("a");
    expect(link).toHaveAttribute("href", `/${page}`);
    expect(link).toHaveAttribute("hreflang", "nl");
  });
});
