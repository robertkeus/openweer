/** Resource route: GET /llms-full.txt — the whole knowledge base as Markdown. */

import type { Route } from "./+types/llms-full[.]txt";
import { articlesIn } from "~/content/kennis.server";
import { termsIn } from "~/content/kennis.server/glossary";
import { langOfRequest } from "~/i18n/site";
import { articleToMarkdown, termsToMarkdown } from "~/lib/kennis-markdown";

export function loader({ request }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  const body = [
    ...articlesIn(lang).map((article) => articleToMarkdown(article, lang)),
    termsToMarkdown(termsIn(lang), lang),
  ].join("\n\n---\n\n");
  return new Response(`${body}\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
