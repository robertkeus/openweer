/**
 * Resource route: GET /sitemap.xml — every page that is live, with the date
 * its text last changed and its address in the other languages. Referenced
 * from public/robots.txt.
 */

import {
  articlesIn,
  GLOSSARY_UPDATED,
  lastUpdated,
} from "~/content/kennis.server";
import { DEFAULT_LANG } from "~/i18n/languages";
import { translationsOf } from "~/i18n/paths";
import { api, type WeatherEvent } from "~/lib/api";
import { articlePath, GLOSSARY_PATH, KENNIS_PATH } from "~/lib/kennis-seo";
import { KNOWN_LOCATIONS } from "~/lib/locations";
import { SITE_URL } from "~/lib/seo";

interface Entry {
  path: string;
  /** Only for pages whose text has a real date; live weather has none. */
  modified?: string;
}

export async function loader() {
  const { events } = await api.events().catch(() => ({ events: [] }));
  const entries: Entry[] = [
    { path: "/" },
    { path: "/evenementen" },
    { path: KENNIS_PATH, modified: lastUpdated() },
    { path: GLOSSARY_PATH, modified: GLOSSARY_UPDATED },
    ...articlesIn(DEFAULT_LANG).map((a) => ({
      path: articlePath(a.slug),
      modified: a.updated,
    })),
    ...KNOWN_LOCATIONS.map((l) => ({ path: `/locatie/${l.slug}` })),
    ...events.map(eventEntry),
    { path: "/docs" },
    { path: "/privacy" },
    { path: "/terms" },
  ];
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries.flatMap(toXml),
    "</urlset>",
  ].join("\n");
  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

/** Wikidata's events are refreshed weekly, changed or not, so that date says nothing. */
function eventEntry(event: WeatherEvent): Entry {
  return {
    path: `/evenement/${event.slug}`,
    modified: event.source_url ? event.updated_at.slice(0, 10) : undefined,
  };
}

/** One <url> per language, each naming all of them, as Google asks. */
function toXml({ path, modified }: Entry): string[] {
  const lastmod = modified ? `<lastmod>${modified}</lastmod>` : "";
  const pages = translationsOf(path).map((page) => ({
    ...page,
    url: escapeXml(SITE_URL + page.path),
  }));
  const links = pages
    .map((p) => alternate(p.lang, p.url))
    .concat(alternate("x-default", pages[0].url))
    .join("");
  return pages.map(
    ({ url }) => `  <url><loc>${url}</loc>${lastmod}${links}</url>`,
  );
}

function alternate(hreflang: string, url: string): string {
  return `<xhtml:link rel="alternate" hreflang="${hreflang}" href="${url}"/>`;
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("'", "&apos;")
    .replaceAll('"', "&quot;");
}
