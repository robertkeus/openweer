/**
 * What every page shares for search engines: address, meta tags and the
 * schema.org nodes that say who publishes this. Pure, so it tests cheaply.
 * Paths come in without a language; `lang` adds it.
 */

import {
  DEFAULT_LANG,
  type Lang,
  LANGUAGE,
  LANGUAGES,
  SITE_NAME,
} from "~/i18n/languages";
import { hasBelgianVersion, ORIGIN, pageUrl, type Site } from "~/i18n/site";
import { siteTexts } from "~/i18n/texts/site";
import { STORES } from "./app-link";

export const SITE_URL = ORIGIN.nl;
/** The project behind all four sites. */
const PROJECT = "OpenWeer";

const ORGANIZATION_ID = `${SITE_URL}/#organisatie`;
const IMAGE = { width: "1200", height: "630" };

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
  /** For pages openweer.be has a version of its own of, and Belgian events. */
  site?: Site;
  /** A state of a page, such as a chosen place: no result of its own. */
  unlisted?: boolean;
}

/** Dutch as it is spoken on this site: for schema.org and shared links. */
function localeOf(lang: Lang, site?: Site): string {
  return lang === "nl" && site === "be" ? "nl-BE" : LANGUAGE[lang].locale;
}

/**
 * The page in every language, wherever it lives; Dutch is for readers of any
 * other one. Every version has to name all of them, whatever site it is on, so
 * `site` only counts for a page that lives on a single one: an event's.
 */
export function alternatesOf(
  path: string,
  site?: Site,
): { lang: string; href: string }[] {
  const onBoth = hasBelgianVersion(path);
  const home = onBoth ? "nl" : site;
  return [
    ...LANGUAGES.map((lang) => ({ lang, href: pageUrl(lang, path, home) })),
    ...(onBoth ? [{ lang: "nl-BE", href: pageUrl("nl", path, "be") }] : []),
    { lang: "x-default", href: pageUrl(DEFAULT_LANG, path, home) },
  ];
}

function addressTags(page: PageSeo, url: string): MetaDescriptor[] {
  return [
    { tagName: "link", rel: "canonical", href: url },
    ...alternatesOf(page.path, page.site).map(({ lang: hrefLang, href }) => ({
      tagName: "link",
      rel: "alternate",
      hrefLang,
      href,
    })),
  ];
}

/** Title, description, addresses and the card for shared links. */
export function pageMeta(page: PageSeo): MetaDescriptor[] {
  const { lang } = page;
  const url = pageUrl(lang, page.path, page.site);
  return [
    { title: page.title },
    { name: "description", content: page.description },
    ...(page.unlisted
      ? [{ name: "robots", content: "noindex, follow" }]
      : addressTags(page, url)),
    { property: "og:type", content: page.type ?? "website" },
    { property: "og:site_name", content: SITE_NAME[lang] },
    {
      property: "og:locale",
      content: localeOf(lang, page.site).replace("-", "_"),
    },
    { property: "og:title", content: page.title },
    { property: "og:description", content: page.description },
    { property: "og:url", content: url },
    { property: "og:image", content: `${SITE_URL}/og-${lang}.png` },
    { property: "og:image:width", content: IMAGE.width },
    { property: "og:image:height", content: IMAGE.height },
    { property: "og:image:alt", content: siteTexts[lang].imageAlt },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}

const TITLE_MAX = 60;

/** Adds the site name when the title still fits in a search result with it. */
export function brandedTitle(title: string, lang: Lang): string {
  const branded = `${title} | ${SITE_NAME[lang]}`;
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
export function websiteRef(lang: Lang, site?: Site): { "@id": string } {
  return { "@id": `${homeUrl(lang, site)}#website` };
}

/** With a slash at the end: "https://openweer.nl/", "https://openweer.nl/de/". */
function homeUrl(lang: Lang, site?: Site): string {
  return `${pageUrl(lang, "/", site).replace(/\/$/, "")}/`;
}

/** Who we are. Only what the site itself shows: no address, no phone. */
export function siteNodes(lang: Lang, site?: Site): object[] {
  return [
    {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: PROJECT,
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/icon-512.png`,
      // Ties the four sites together as one publisher.
      sameAs: [
        "https://github.com/robertkeus/OpenRainRadar",
        ...Object.values(ORIGIN).filter((origin) => origin !== SITE_URL),
      ],
    },
    {
      "@type": "WebSite",
      ...websiteRef(lang, site),
      name: SITE_NAME[lang],
      ...(SITE_NAME[lang] === PROJECT ? {} : { alternateName: PROJECT }),
      url: pageUrl(lang, "/", site),
      inLanguage: localeOf(lang, site),
      publisher: publisherRef,
    },
  ];
}

/** The phone app, with the two pages where assistants look for apps. */
export function appNode(lang: Lang): object {
  return {
    "@type": "MobileApplication",
    "@id": `${SITE_URL}/#app`,
    name: SITE_NAME[lang],
    ...(SITE_NAME[lang] === PROJECT ? {} : { alternateName: PROJECT }),
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "iOS, iPadOS, Android",
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    sameAs: STORES.map(({ href }) => href),
    publisher: publisherRef,
  };
}

/** The open API and its MCP server, for the page that explains them. */
export function apiNode(page: Omit<PageSeo, "type">): object {
  return {
    "@type": "WebAPI",
    "@id": `${SITE_URL}/#api`,
    name: page.title,
    description: page.description,
    url: `${SITE_URL}/api/mcp`,
    documentation: pageUrl(page.lang, page.path),
    termsOfService: pageUrl(page.lang, "/terms"),
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    provider: publisherRef,
  };
}

export interface Crumb {
  name: string;
  /** The Dutch path, like every path in the code. */
  path: string;
}

export function breadcrumbNode(
  crumbs: readonly Crumb[],
  lang: Lang,
  site?: Site,
): object {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: pageUrl(lang, crumb.path, site),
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
