/** Resource route: GET /llms-full.txt — the whole knowledge base as Markdown, in Dutch. */

import { articlesIn } from "~/content/kennis.server";
import { termsIn } from "~/content/kennis.server/glossary";
import { articleToMarkdown, termsToMarkdown } from "~/lib/kennis-markdown";

export function loader() {
  const body = [
    ...articlesIn("nl").map((article) => articleToMarkdown(article, "nl")),
    termsToMarkdown(termsIn("nl"), "nl"),
  ].join("\n\n---\n\n");
  return new Response(`${body}\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
