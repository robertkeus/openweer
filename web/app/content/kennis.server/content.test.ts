/** The rules every article keeps. A new article is checked by adding it to index.ts. */

import { describe, expect, it } from "vitest";
import { articleToMarkdown } from "~/lib/kennis-markdown";
import { articleMeta, articlePath } from "~/lib/kennis-seo";
import { LANGUAGES } from "~/i18n/languages";
import { articlesIn, findArticle, lastUpdated } from ".";
import { termsIn } from "./glossary";

const ARTICLES = articlesIn("nl");
const TERMS = termsIn("nl");
const EVERY_ARTICLE = LANGUAGES.flatMap((lang) =>
  articlesIn(lang).map((a) => [`${lang} ${a.slug}`, a, lang] as const),
);

const words = (text: string) => text.trim().split(/\s+/).length;
const internalLinks = (text: string) =>
  [...text.matchAll(/\]\((\/kennis\/[^)]+)\)/g)].map((m) => m[1]);

describe.each(EVERY_ARTICLE)("%s", (_, article, lang) => {
  it("fits in a search result", () => {
    const meta = articleMeta(article, lang);
    expect(meta[0].title.length).toBeGreaterThanOrEqual(30);
    expect(meta[0].title.length).toBeLessThanOrEqual(60);
    expect(article.description.length).toBeGreaterThanOrEqual(110);
    expect(article.description.length).toBeLessThanOrEqual(160);
  });

  it("starts with an answer of 40 to 60 words", () => {
    expect(words(article.answer)).toBeGreaterThanOrEqual(40);
    expect(words(article.answer)).toBeLessThanOrEqual(60);
  });

  it("names its sources and its dates", () => {
    expect(article.sources.length).toBeGreaterThanOrEqual(2);
    for (const { url } of article.sources) expect(url).toMatch(/^https:\/\//);
    expect(article.updated >= article.published).toBe(true);
    expect(article.questions.length).toBeGreaterThanOrEqual(2);
  });

  it("only links to articles that exist", () => {
    expect(article.related).not.toContain(article.slug);
    for (const slug of article.related)
      expect(findArticle(slug, lang)).toBeDefined();
    const known = ARTICLES.map((a) => articlePath(a.slug));
    for (const link of internalLinks(articleToMarkdown(article, "nl"))) {
      expect(known).toContain(link);
    }
  });

  it("has tables with a cell for every column", () => {
    for (const block of article.sections.flatMap((s) => s.body)) {
      if (typeof block === "string" || "list" in block) continue;
      for (const row of block.table.rows) {
        expect(row).toHaveLength(block.table.head.length);
      }
    }
  });
});

describe("the knowledge base", () => {
  it.each(LANGUAGES)("has one of every title and description in %s", (lang) => {
    for (const key of ["slug", "title", "description", "heading"] as const) {
      const all = articlesIn(lang).map((a) => a[key]);
      expect(new Set(all).size).toBe(all.length);
    }
  });

  it("links to every article from another one", () => {
    const linked = new Set(ARTICLES.flatMap((a) => a.related));
    for (const { slug } of ARTICLES) expect(linked).toContain(slug);
  });

  it("gives terms their own anchor and a real article", () => {
    expect(new Set(TERMS.map((t) => t.id)).size).toBe(TERMS.length);
    for (const { article } of TERMS) {
      if (article) expect(findArticle(article, "nl")).toBeDefined();
    }
  });

  it("knows its newest change", () => {
    expect(lastUpdated()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("articleToMarkdown", () => {
  it("writes full addresses and tables", () => {
    const text = articleToMarkdown(ARTICLES[0], "nl");
    expect(text).toContain("](https://openweer.nl/kennis/");
    expect(text).not.toContain("](/");
    expect(text).toContain("| Januari |");
  });
});
