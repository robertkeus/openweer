/** Resource route: GET /llms-full.txt — the whole knowledge base as Markdown. */

import { ARTICLES } from "~/content/kennis.server";
import { TERMS } from "~/content/kennis.server/glossary";
import { articleToMarkdown, termsToMarkdown } from "~/lib/kennis-markdown";

export function loader() {
  const body = [
    ...ARTICLES.map(articleToMarkdown),
    termsToMarkdown(TERMS),
  ].join("\n\n---\n\n");
  return new Response(`${body}\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
