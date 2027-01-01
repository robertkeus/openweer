import type { MiddlewareFunction } from "react-router";
import { findArticle } from "~/content/kennis.server";
import { termsIn } from "~/content/kennis.server/glossary";
import { langOf } from "~/i18n/paths";
import { pageUrl } from "~/i18n/site";
import { articleToMarkdown, termsToMarkdown } from "./kennis-markdown";
import { articlePath } from "./kennis-seo";

/** Only an explicit preference for Markdown overrides the usual HTML response. */
export function prefersMarkdown(accept: string | null): boolean {
  const weights = new Map<string, number>();
  for (const range of accept?.toLowerCase().split(",") ?? []) {
    const [type, ...parameters] = range.split(";").map((part) => part.trim());
    const q = parameters.find((part) => part.startsWith("q="));
    const weight = q === undefined ? 1 : Number(q.slice(2));
    if (weight >= 0 && weight <= 1) weights.set(type, weight);
  }
  const markdown = weights.get("text/markdown") ?? 0;
  const html = weights.get("text/html");
  if (html !== undefined) return markdown > html;
  // At equal quality an exact match is more specific than a wildcard.
  return (
    markdown > 0 &&
    markdown >= (weights.get("text/*") ?? weights.get("*/*") ?? 0)
  );
}

// Both /kennis/begrippen.md and article.md match the dynamic :slug route.
export const knowledgeMarkdown: MiddlewareFunction<Response> = async (
  { request, params },
  next,
) => {
  const { pathname } = new URL(request.url);
  if (
    !["GET", "HEAD"].includes(request.method) ||
    pathname.endsWith(".data") ||
    pathname.endsWith("/")
  )
    return next();

  const raw = params.slug ?? "begrippen";
  const alias = raw.endsWith(".md");
  const lang = langOf(pathname);
  const slug = alias ? raw.slice(0, -3) : raw;
  const article = findArticle(slug, lang);
  if (!article && slug !== "begrippen") return next();

  const canonical = pageUrl(lang, articlePath(slug));
  if (alias || prefersMarkdown(request.headers.get("Accept"))) {
    const text = article
      ? articleToMarkdown(article, lang)
      : termsToMarkdown(termsIn(lang), lang);
    return new Response(request.method === "HEAD" ? null : text + "\n", {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Language": lang,
        "Cache-Control": "no-cache",
        Vary: "Accept",
        Link: `<${canonical}>; rel="canonical"`,
        ...(alias ? { "X-Robots-Tag": "noindex" } : {}),
      },
    });
  }

  const response = await next();
  if (response.ok) {
    response.headers.append("Vary", "Accept");
    response.headers.append(
      "Link",
      `<${canonical}.md>; rel="alternate"; type="text/markdown"`,
    );
  }
  return response;
};
