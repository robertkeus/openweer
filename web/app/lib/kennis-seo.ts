/** Meta tags and schema.org for the knowledge base. Pure. */

import type { Article } from "~/content/kennis.server/article";
import type { Term } from "~/content/kennis.server/glossary";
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

export const KENNIS: Crumb = { name: "Kennis", path: "/kennis" };
const HOME: Crumb = { name: "Radar", path: "/" };

export function articlePath(slug: string): string {
  return `${KENNIS.path}/${slug}`;
}

export function crumbsTo(name: string, path: string): Crumb[] {
  return [HOME, KENNIS, { name, path }];
}

export function markdownAlternate(path: string): MetaDescriptor {
  return {
    tagName: "link",
    rel: "alternate",
    type: "text/markdown",
    href: `${SITE_URL}${path}.md`,
  };
}

export function articleMeta(article: Article): MetaDescriptor[] {
  return [
    ...pageMeta({
      title: brandedTitle(article.title),
      description: article.description,
      path: articlePath(article.slug),
      type: "article",
    }),
    markdownAlternate(articlePath(article.slug)),
    { property: "article:published_time", content: article.published },
    { property: "article:modified_time", content: article.updated },
  ];
}

export function articleNodes(article: Article): object[] {
  const url = `${SITE_URL}${articlePath(article.slug)}`;
  return [
    ...siteNodes(),
    {
      "@type": "Article",
      "@id": `${url}#artikel`,
      headline: article.heading,
      description: article.answer,
      image: `${SITE_URL}/og.png`,
      datePublished: article.published,
      dateModified: article.updated,
      inLanguage: "nl-NL",
      mainEntityOfPage: url,
      isPartOf: websiteRef,
      author: publisherRef,
      publisher: publisherRef,
      citation: article.sources.map((s) => s.url),
    },
    breadcrumbNode(crumbsTo(article.name, articlePath(article.slug))),
    faqNode(article.questions),
  ];
}

export function glossaryNodes(terms: readonly Term[], crumbs: Crumb[]) {
  const url = `${SITE_URL}${crumbs[crumbs.length - 1].path}`;
  return [
    ...siteNodes(),
    {
      "@type": "DefinedTermSet",
      "@id": `${url}#begrippen`,
      name: "Weerbegrippen",
      url,
      inLanguage: "nl-NL",
      hasDefinedTerm: terms.map((t) => ({
        "@type": "DefinedTerm",
        "@id": `${url}#${t.id}`,
        name: t.name,
        description: t.text,
      })),
    },
    breadcrumbNode(crumbs),
  ];
}
