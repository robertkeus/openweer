/** Articles as Markdown, for llms-full.txt. Pure. */

import type { Article, Block } from "~/content/kennis.server/article";
import type { Term } from "~/content/kennis.server/glossary";
import { SITE_URL } from "./seo";

export function articleToMarkdown(article: Article): string {
  return [
    `# ${article.heading}`,
    `Adres: ${SITE_URL}/kennis/${article.slug}\nBijgewerkt: ${article.updated}`,
    article.answer,
    ...article.sections.flatMap((s) => [
      `## ${s.heading}`,
      ...s.body.map(blockToMarkdown),
    ]),
    "## Veelgestelde vragen",
    ...article.questions.map((q) => `### ${q.question}\n\n${q.answer}`),
    "## Bronnen",
    article.sources.map((s) => `- [${s.label}](${s.url})`).join("\n"),
  ].join("\n\n");
}

export function termsToMarkdown(terms: readonly Term[]): string {
  return [
    "# Weerbegrippen",
    terms.map((t) => `- **${t.name}:** ${t.text}`).join("\n"),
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
