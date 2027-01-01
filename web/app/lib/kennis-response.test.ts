import { RouterContextProvider } from "react-router";
import { describe, expect, it } from "vitest";
import { articlesIn, GLOSSARY_UPDATED } from "~/content/kennis.server";
import { termsIn } from "~/content/kennis.server/glossary";
import { loader as llmsFull } from "~/routes/llms-full[.]txt";
import { articleMeta } from "./kennis-seo";
import { knowledgeMarkdown, prefersMarkdown } from "./kennis-response.server";
import { SITE_URL } from "./seo";

const fullText = () =>
  llmsFull({
    request: new Request(`${SITE_URL}/llms-full.txt`),
  } as never).text();

describe("prefersMarkdown", () => {
  it.each([
    [null, false],
    ["*/*", false],
    ["text/markdown", true],
    ["text/markdown, */*", true],
    ["text/markdown;q=0", false],
    ["text/markdown;q=oops", false],
    ["text/markdown;q=0.1, text/html", false],
    ["text/markdown, text/html", false],
    ["TEXT/MARKDOWN; charset=utf-8, */*;q=0.2", true],
    ["text/*, text/markdown;q=0.2", false],
  ] as const)("handles %s", (header, expected) => {
    expect(prefersMarkdown(header)).toBe(expected);
  });
});

async function requestPage(path: string, accept = "*/*", method = "GET") {
  const url = new URL("/kennis/" + path, SITE_URL);
  const slug = path.replace(/\.data$|\/$/, "");
  const response = await knowledgeMarkdown(
    {
      request: new Request(url, { method, headers: { Accept: accept } }),
      url,
      context: new RouterContextProvider(),
      params: slug === "begrippen" ? {} : { slug },
      pattern: "/kennis/:slug",
    },
    async () =>
      new Response("router", { headers: { Vary: "Accept-Encoding" } }),
  );
  if (!response) throw new Error("Missing response");
  return response;
}

describe("knowledge base representations", () => {
  it.each(articlesIn("nl"))(
    "keeps $slug in sync with HTML and llms-full.txt",
    async (article) => {
      const html = await requestPage(article.slug);
      expect(await html.text()).toBe("router");
      expect(html.headers.get("Vary")).toBe("Accept-Encoding, Accept");
      const alt = articleMeta(article, "nl").find(
        (tag) => tag.type === "text/markdown",
      );
      expect(alt?.href).toBe(`${SITE_URL}/kennis/${article.slug}.md`);
      expect(html.headers.get("Link")).toContain(`<${alt?.href}>`);
      const alias = await requestPage(article.slug + ".md");
      const negotiated = await requestPage(article.slug, "text/markdown");
      expect(negotiated.headers.get("Vary")).toBe("Accept");
      expect(negotiated.headers.get("X-Robots-Tag")).toBeNull();
      expect(alias.headers.get("X-Robots-Tag")).toBe("noindex");
      expect(alias.headers.get("Link")).toBe(
        `<${SITE_URL}/kennis/${article.slug}>; rel="canonical"`,
      );
      expect(alias.headers.get("Content-Type")).toMatch(/^text\/markdown/);
      const text = await alias.text();
      expect(await negotiated.text()).toBe(text);
      expect(await fullText()).toContain(text);
      for (const part of [
        article.answer,
        "Door OpenWeer",
        article.published,
        article.updated,
        ...article.sources.map((s) => s.url),
        ...article.related.map((slug) => SITE_URL + "/kennis/" + slug),
      ])
        expect(text).toContain(part);
      expect(text).not.toContain("](/");
    },
  );

  it("keeps the glossary, date and article links in both forms", async () => {
    const text = await (await requestPage("begrippen.md")).text();
    expect(await (await requestPage("begrippen", "text/markdown")).text()).toBe(
      text,
    );
    expect(await fullText()).toContain(text);
    expect(text).toContain(GLOSSARY_UPDATED);
    for (const term of termsIn("nl")) {
      expect(text).toContain(term.text);
      if (term.article)
        expect(text).toContain(SITE_URL + "/kennis/" + term.article);
    }
  });

  it.each(["onbekend.md", "ijzel.md.md", "windkracht/", "ijzel.data"])(
    "leaves %s to the router",
    async (slug) => {
      expect(await (await requestPage(slug, "text/markdown")).text()).toBe(
        "router",
      );
    },
  );

  it("leaves writes to the router and returns headers only on HEAD", async () => {
    expect(await (await requestPage("ijzel.md", "*/*", "POST")).text()).toBe(
      "router",
    );
    const head = await requestPage("ijzel", "text/markdown", "HEAD");
    expect(head.headers.get("Content-Type")).toContain("text/markdown");
    expect(head.body).toBeNull();
  });
});
