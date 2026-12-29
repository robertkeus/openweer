/** One source for the individual Markdown pages and llms-full.txt. */

import {
  findArticle,
  GLOSSARY_UPDATED,
  relatedArticles,
} from "~/content/kennis.server";
import type { Article, Block } from "~/content/kennis.server/article";
import type { Term } from "~/content/kennis.server/glossary";
import { articlePath } from "./kennis-seo";
import { SITE_URL } from "./seo";

export function articleToMarkdown(article: Article): string {
  return [
    `# ${article.heading}`,
    `Adres: ${SITE_URL}${articlePath(article.slug)}`,
    `Door OpenWeer · Gepubliceerd op ${article.published} · Bijgewerkt: ${article.updated}`,
    article.answer,
    ...article.sections.flatMap((s) => [
      `## ${s.heading}`,
      ...s.body.map(blockToMarkdown),
    ]),
    "## Veelgestelde vragen",
    ...article.questions.map((q) => `### ${q.question}\n\n${q.answer}`),
    "## Bronnen",
    article.sources.map((s) => `- [${s.label}](${s.url})`).join("\n"),
    "## Lees ook",
    [
      ...relatedArticles(article).map(
        (other) =>
          `- [${other.heading}](${SITE_URL}${articlePath(other.slug)})`,
      ),
      `- [Weerbegrippen uitgelegd](${SITE_URL}/kennis/begrippen)`,
    ].join("\n"),
  ].join("\n\n");
}

export function termsToMarkdown(terms: readonly Term[]): string {
  return [
    "# Weerbegrippen",
    `Adres: ${SITE_URL}/kennis/begrippen`,
    `Bijgewerkt: ${GLOSSARY_UPDATED}`,
    [...terms]
      .sort((a, b) => a.name.localeCompare(b.name, "nl"))
      .map((t) => {
        const article = t.article && findArticle(t.article);
        const more = article
          ? ` [${article.name}](${SITE_URL}${articlePath(article.slug)})`
          : "";
        return `- **${t.name}:** ${t.text}${more}`;
      })
      .join("\n"),
  ].join("\n\n");
}

function blockToMarkdown(block: Block): string {
  if (typeof block === "string") return absoluteLinks(block);
  if ("list" in block) {
    return block.list.map((item) => `- ${absoluteLinks(item)}`).join("\n");
  }
  const { caption, head, rows } = block.table;
  return [
    row(head),
    row(head.map(() => "---")),
    ...rows.map(row),
    "",
    caption,
  ].join("\n");
}

function row(cells: readonly string[]): string {
  return `| ${cells.join(" | ")} |`;
}

function absoluteLinks(text: string): string {
  return text.replaceAll("](/", `](${SITE_URL}/`);
}
