/**
 * What every page shares for search engines: address, meta tags and the
 * schema.org nodes that say who publishes this. Pure, so it tests cheaply.
 * Paths come in without a language; `lang` adds it.
 */

import { DEFAULT_LANG, type Lang, LANGUAGE } from "~/i18n/languages";
import { localePath, translationsOf } from "~/i18n/paths";
import { siteTexts } from "~/i18n/texts/site";

export const SITE_URL = "https://openweer.nl";
export const SITE_NAME = "OpenWeer";

const ORGANIZATION_ID = `${SITE_URL}/#organisatie`;
const IMAGE = {
  url: `${SITE_URL}/og.png`,
  width: "1200",
  height: "630",
};

export interface MetaDescriptor {
  [key: string]: string;
}

interface PageSeo {
  title: string;
  description: string;
  /** The Dutch path, starting with a slash. */
  path: string;
  lang: Lang;
  type?: "website" | "article";
}

/** The full address of a page in a language. */
export function pageUrl(lang: Lang, path: string): string {
  return SITE_URL + localePath(lang, path);
}

/** The page in every language; Dutch is for readers of any other one. */
function alternates(path: string): MetaDescriptor[] {
  const link = (hrefLang: string, href: string) => ({
    tagName: "link",
    rel: "alternate",
    hrefLang,
    href: SITE_URL + href,
  });
  return [
    ...translationsOf(path).map((t) => link(t.lang, t.path)),
    link("x-default", localePath(DEFAULT_LANG, path)),
  ];
}

/** Title, description, addresses and the card for shared links. */
export function pageMeta(page: PageSeo): MetaDescriptor[] {
  const { lang } = page;
  const url = pageUrl(lang, page.path);
  return [
    { title: page.title },
    { name: "description", content: page.description },
    { tagName: "link", rel: "canonical", href: url },
    ...alternates(page.path),
    { property: "og:type", content: page.type ?? "website" },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:locale", content: LANGUAGE[lang].openGraph },
    { property: "og:title", content: page.title },
    { property: "og:description", content: page.description },
    { property: "og:url", content: url },
    { property: "og:image", content: IMAGE.url },
    { property: "og:image:width", content: IMAGE.width },
    { property: "og:image:height", content: IMAGE.height },
    { property: "og:image:alt", content: siteTexts[lang].imageAlt },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}

const TITLE_MAX = 60;

/** Adds the site name when the title still fits in a search result with it. */
export function brandedTitle(title: string): string {
  const branded = `${title} | ${SITE_NAME}`;
  return branded.length <= TITLE_MAX ? branded : title;
}

/**
 * "/kennis/" as "/kennis". Slashes at the front collapse too, so the result can
 * never be read as another site ("//voorbeeld.nl").
 */
export function withoutTrailingSlash(path: string): string {
  return `/${path.replace(/^\/+|\/+$/g, "")}`;
}

/**
 * JSON.stringify for inline <script type="application/ld+json"> use: escapes
 * `<` so researched/LLM text can never close the script tag (XSS).
 */
export function serializeJsonLd(value: object): string {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

/** One graph per page; the nodes point at each other by @id. */
export function jsonLdGraph(nodes: readonly object[]): object {
  return { "@context": "https://schema.org", "@graph": nodes };
}

export const publisherRef = { "@id": ORGANIZATION_ID };

/** The site in one language, as schema.org sees it. */
export function websiteRef(lang: Lang): { "@id": string } {
  return { "@id": `${homeUrl(lang)}#website` };
}

/** With a slash at the end: "https://openweer.nl/", "https://openweer.nl/de/". */
function homeUrl(lang: Lang): string {
  return `${pageUrl(lang, "/").replace(/\/$/, "")}/`;
}

/** Who we are. Only what the site itself shows: no address, no phone. */
export function siteNodes(lang: Lang): object[] {
  return [
    {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/icon-512.png`,
      sameAs: ["https://github.com/robertkeus/OpenWeather"],
    },
    {
      "@type": "WebSite",
      ...websiteRef(lang),
      name: SITE_NAME,
      url: pageUrl(lang, "/"),
      inLanguage: LANGUAGE[lang].locale,
      publisher: publisherRef,
    },
  ];
}

export interface Crumb {
  name: string;
  /** The Dutch path, like every path in the code. */
  path: string;
}

export function breadcrumbNode(crumbs: readonly Crumb[], lang: Lang): object {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: pageUrl(lang, crumb.path),
    })),
  };
}

export interface Question {
  question: string;
  answer: string;
}

export function faqNode(questions: readonly Question[]): object {
  return {
    "@type": "FAQPage",
    mainEntity: questions.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}
