/**
 * Resource route: GET /sitemap.xml — every page that is live, with the date
 * its text last changed. Referenced from public/robots.txt.
 */

import {
  ARTICLES,
  GLOSSARY_UPDATED,
  lastUpdated,
} from "~/content/kennis.server";
import { api, type WeatherEvent } from "~/lib/api";
import { articlePath, KENNIS } from "~/lib/kennis-seo";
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
    { path: KENNIS.path, modified: lastUpdated() },
    { path: `${KENNIS.path}/begrippen`, modified: GLOSSARY_UPDATED },
    ...ARTICLES.map((a) => ({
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
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map(toXml),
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

function toXml({ path, modified }: Entry): string {
  const lastmod = modified ? `<lastmod>${modified}</lastmod>` : "";
  return `  <url><loc>${escapeXml(SITE_URL + path)}</loc>${lastmod}</url>`;
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("'", "&apos;")
    .replaceAll('"', "&quot;");
}
