/**
 * Resource route: GET /sitemap.xml — every page that has its home on this
 * site, with the date its text last changed and its address in the other
 * languages. Referenced from public/robots.txt.
 */

import type { Route } from "./+types/sitemap[.]xml";
import {
  articlesIn,
  GLOSSARY_UPDATED,
  lastUpdated,
} from "~/content/kennis.server";
import { DEFAULT_LANG, LANGUAGES } from "~/i18n/languages";
import { ORIGIN, pageUrl, type Site, siteOf } from "~/i18n/site";
import { api, type WeatherEvent } from "~/lib/api";
import { articlePath, GLOSSARY_PATH, KENNIS_PATH } from "~/lib/kennis-seo";
import { KNOWN_LOCATIONS } from "~/lib/locations";
import { alternatesOf } from "~/lib/seo";

interface Entry {
  path: string;
  /** Only for pages whose text has a real date; live weather has none. */
  modified?: string;
  /** The site of an event's country; the path doesn't tell. */
  home?: Site;
}

export async function loader({ request }: Route.LoaderArgs) {
  const site = siteOf(new URL(request.url).hostname);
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
    ...entries.flatMap((entry) => toXml(entry, site)),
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
    home: event.country === "be" ? "be" : "nl",
  };
}

/** One <url> per language, each naming all of them, as Google asks. */
function toXml({ path, modified, home }: Entry, site: Site): string[] {
  const lastmod = modified ? `<lastmod>${modified}</lastmod>` : "";
  const links = alternatesOf(path, home)
    .map(({ lang, href }) => alternate(lang, escapeXml(href)))
    .join("");
  return LANGUAGES.map((lang) => pageUrl(lang, path, home ?? site))
    .filter((url) => site === "copy" || url.startsWith(ORIGIN[site]))
    .map(
      (url) => `  <url><loc>${escapeXml(url)}</loc>${lastmod}${links}</url>`,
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
