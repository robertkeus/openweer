/** Meta tags and schema.org for the knowledge base. Pure. */

import type { Article } from "~/content/kennis.server/article";
import type { Term } from "~/content/kennis.server/glossary";
import { type Lang, LANGUAGE } from "~/i18n/languages";
import { pageUrl } from "~/i18n/site";
import { knowledgeTexts } from "~/i18n/texts/knowledge";
import { siteTexts } from "~/i18n/texts/site";
import {
  breadcrumbNode,
  brandedTitle,
  type Crumb,
  faqNode,
  type MetaDescriptor,
  pageMeta,
  publisherRef,
  SITE_URL,
  siteNodes,
  websiteRef,
} from "./seo";

export const KENNIS_PATH = "/kennis";
export const GLOSSARY_PATH = `${KENNIS_PATH}/begrippen`;

export function articlePath(slug: string): string {
  return `${KENNIS_PATH}/${slug}`;
}

export function crumbsTo(name: string, path: string, lang: Lang): Crumb[] {
  return [
    { name: siteTexts[lang].menu.radar, path: "/" },
    { name: knowledgeTexts[lang].name, path: KENNIS_PATH },
    { name, path },
  ];
}

export function markdownAlternate(path: string, lang: Lang): MetaDescriptor {
  return {
    tagName: "link",
    rel: "alternate",
    type: "text/markdown",
    href: `${pageUrl(lang, path)}.md`,
  };
}

export function articleMeta(article: Article, lang: Lang): MetaDescriptor[] {
  return [
    ...pageMeta({
      title: brandedTitle(article.title, lang),
      description: article.description,
      path: articlePath(article.slug),
      lang,
      type: "article",
    }),
    markdownAlternate(articlePath(article.slug), lang),
    { property: "article:published_time", content: article.published },
    { property: "article:modified_time", content: article.updated },
  ];
}

export function articleNodes(article: Article, lang: Lang): object[] {
  const path = articlePath(article.slug);
  const url = pageUrl(lang, path);
  return [
    ...siteNodes(lang),
    {
      "@type": "Article",
      "@id": `${url}#artikel`,
      headline: article.heading,
      description: article.answer,
      image: `${SITE_URL}/og-${lang}.png`,
      datePublished: article.published,
      dateModified: article.updated,
      inLanguage: LANGUAGE[lang].locale,
      mainEntityOfPage: url,
      isPartOf: websiteRef(lang),
      author: publisherRef,
      publisher: publisherRef,
      citation: article.sources.map((s) => s.url),
    },
    breadcrumbNode(crumbsTo(article.name, path, lang), lang),
    faqNode(article.questions),
  ];
}

export function glossaryNodes(terms: readonly Term[], lang: Lang): object[] {
  const t = knowledgeTexts[lang].glossary;
  const url = pageUrl(lang, GLOSSARY_PATH);
  return [
    ...siteNodes(lang),
    {
      "@type": "DefinedTermSet",
      "@id": `${url}#begrippen`,
      name: t.heading,
      url,
      inLanguage: LANGUAGE[lang].locale,
      hasDefinedTerm: terms.map((t) => ({
        "@type": "DefinedTerm",
        "@id": `${url}#${t.id}`,
        name: t.name,
        description: t.text,
      })),
    },
    breadcrumbNode(crumbsTo(t.name, GLOSSARY_PATH, lang), lang),
  ];
}
