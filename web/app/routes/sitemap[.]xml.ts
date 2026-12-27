/**
 * Resource route: GET /sitemap.xml — static pages, location pages, and all
 * researched event pages. Referenced from public/robots.txt.
 */

import { api } from "~/lib/api";
import { SITE_URL } from "~/lib/event-seo";
import { KNOWN_LOCATIONS } from "~/lib/locations";

export async function loader() {
  const { events } = await api.events().catch(() => ({ events: [] }));
  const urls = [
    `${SITE_URL}/`,
    `${SITE_URL}/evenementen`,
    `${SITE_URL}/docs`,
    ...KNOWN_LOCATIONS.map((l) => `${SITE_URL}/locatie/${l.slug}`),
    ...events.map((e) => `${SITE_URL}/evenement/${e.slug}`),
  ];
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`),
    "</urlset>",
  ].join("\n");
  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("'", "&apos;")
    .replaceAll('"', "&quot;");
}
