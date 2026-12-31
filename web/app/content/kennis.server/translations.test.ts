/** A translation says the same as the Dutch article: nothing more, nothing less. */

import { describe, expect, it } from "vitest";
import { LANGUAGES } from "~/i18n/languages";
import { articleToMarkdown } from "~/lib/kennis-markdown";
import { articlesIn, findArticle } from ".";
import type { Article, Block } from "./article";
import { termsIn } from "./glossary";

const TRANSLATIONS = LANGUAGES.filter((lang) => lang !== "nl");

function shapeOf(block: Block): string {
  if (typeof block === "string") return "text";
  if ("list" in block) return `list of ${block.list.length}`;
  const { head, rows, rainColumn } = block.table;
  return `table of ${rows.length} by ${head.length}, rain in ${rainColumn}`;
}

const structureOf = (article: Article) =>
  article.sections.map((s) => s.body.map(shapeOf));

/** The Dutch addresses the text links to, in the order they come up. */
function linksOf(article: Article): string[] {
  const text = JSON.stringify([
    article.answer,
    article.sections,
    article.questions,
  ]);
  return [...text.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]).sort();
}

/** "26,5" and "26.5" are the same number; so are "1 000" and "1.000". */
const digitsOf = (cell: string) => cell.replace(/\D/g, "");

const tablesOf = (article: Article) =>
  article.sections
    .flatMap((s) => s.body)
    .flatMap((b) =>
      typeof b === "object" && "table" in b
        ? [b.table.rows.map((row) => row.map(digitsOf))]
        : [],
    );

describe.each(TRANSLATIONS)("the articles in %s", (lang) => {
  it.each(articlesIn("nl"))("$slug says the same", (dutch) => {
    const article = findArticle(dutch.slug, lang);
    if (!article) throw new Error("no translation");
    expect(structureOf(article)).toEqual(structureOf(dutch));
    expect(linksOf(article)).toEqual(linksOf(dutch));
    expect(tablesOf(article)).toEqual(tablesOf(dutch));
    expect(article.questions).toHaveLength(dutch.questions.length);
    expect(article.sources.map((s) => s.url)).toEqual(
      dutch.sources.map((s) => s.url),
    );
    expect(article.heading).not.toBe(dutch.heading);
    expect(article.answer).not.toBe(dutch.answer);
  });

  it("link to pages in the same language in Markdown", () => {
    for (const article of articlesIn(lang)) {
      const text = articleToMarkdown(article, lang);
      expect(text).not.toContain("](/");
      expect(text).not.toContain("](https://openweer.nl/kennis");
    }
  });
});

describe.each(TRANSLATIONS)("the glossary in %s", (lang) => {
  it("explains the same words", () => {
    const dutch = termsIn("nl");
    const terms = termsIn(lang);
    expect(terms.map((t) => [t.id, t.article])).toEqual(
      dutch.map((t) => [t.id, t.article]),
    );
    terms.forEach((term, i) => expect(term.text).not.toBe(dutch[i].text));
  });
});
