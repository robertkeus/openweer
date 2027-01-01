/** One source for the individual Markdown pages and llms-full.txt. */

import {
  findArticle,
  GLOSSARY_UPDATED,
  relatedArticles,
} from "~/content/kennis.server";
import type { Article, Block } from "~/content/kennis.server/article";
import type { Term } from "~/content/kennis.server/glossary";
import type { Lang } from "~/i18n/languages";
import { pageUrl } from "~/i18n/site";
import { knowledgeTexts } from "~/i18n/texts/knowledge";
import { articlePath, GLOSSARY_PATH } from "./kennis-seo";

export function articleToMarkdown(article: Article, lang: Lang): string {
  const t = knowledgeTexts[lang];
  return [
    `# ${article.heading}`,
    `${t.markdown.address} ${pageUrl(lang, articlePath(article.slug))}`,
    t.markdown.byline(article.published, article.updated),
    article.answer,
    ...article.sections.flatMap((s) => [
      `## ${s.heading}`,
      ...s.body.map((block) => blockToMarkdown(block, lang)),
    ]),
    `## ${t.questions}`,
    ...article.questions.map((q) => `### ${q.question}\n\n${q.answer}`),
    `## ${t.sources}`,
    article.sources.map((s) => `- [${s.label}](${s.url})`).join("\n"),
    `## ${t.readNext}`,
    [
      ...relatedArticles(article, lang).map(
        (other) =>
          `- [${other.heading}](${pageUrl(lang, articlePath(other.slug))})`,
      ),
      `- [${t.glossary.link}](${pageUrl(lang, GLOSSARY_PATH)})`,
    ].join("\n"),
  ].join("\n\n");
}

export function termsToMarkdown(terms: readonly Term[], lang: Lang): string {
  const t = knowledgeTexts[lang];
  return [
    `# ${t.glossary.heading}`,
    `${t.markdown.address} ${pageUrl(lang, GLOSSARY_PATH)}`,
    t.markdown.updated(GLOSSARY_UPDATED),
    [...terms]
      .sort((a, b) => a.name.localeCompare(b.name, lang))
      .map((term) => {
        const article = term.article && findArticle(term.article, lang);
        const more = article
          ? ` [${article.name}](${pageUrl(lang, articlePath(article.slug))})`
          : "";
        return `- **${term.name}:** ${term.text}${more}`;
      })
      .join("\n"),
  ].join("\n\n");
}

function blockToMarkdown(block: Block, lang: Lang): string {
  if (typeof block === "string") return absoluteLinks(block, lang);
  if ("list" in block) {
    return block.list
      .map((item) => `- ${absoluteLinks(item, lang)}`)
      .join("\n");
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

function absoluteLinks(text: string, lang: Lang): string {
  return text.replace(
    /\]\((\/[^)]*)\)/g,
    (_, path: string) => `](${pageUrl(lang, path)})`,
  );
}
