/**
 * Pure SEO/GEO builders for the event pages: meta descriptors and schema.org
 * JSON-LD (Event + FAQPage). Kept free of React so they unit-test cheaply.
 */

import type { WeatherEvent } from "~/lib/api";

export const SITE_URL = "https://openweer.nl";

const NL = "nl-NL";

/** "19 – 21 juni 2026" (or "19 juni 2026" for one-day events). */
export function formatEventDates(startIso: string, endIso: string): string {
  const start = new Date(`${startIso}T12:00:00`);
  const end = new Date(`${endIso}T12:00:00`);
  const full = new Intl.DateTimeFormat(NL, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  if (startIso === endIso) return full.format(start);
  if (
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth()
  ) {
    return `${start.getDate()} – ${full.format(end)}`;
  }
  return `${full.format(start)} – ${full.format(end)}`;
}

/** "20 t/m 23 juli", "31 juli t/m 8 aug." or "19 sept.": for lists, without the year. */
export function formatEventRange(startIso: string, endIso: string): string {
  const start = new Date(`${startIso}T12:00:00`);
  const end = new Date(`${endIso}T12:00:00`);
  const short = new Intl.DateTimeFormat(NL, { day: "numeric", month: "short" });
  if (startIso === endIso) return short.format(start);
  const sameMonth = start.getMonth() === end.getMonth();
  return `${sameMonth ? start.getDate() : short.format(start)} t/m ${short.format(end)}`;
}

interface MetaDescriptor {
  [key: string]: string;
}

export function eventMeta(event: WeatherEvent): MetaDescriptor[] {
  const title = `Weer ${event.name} — verwachting & regenradar | OpenWeer`;
  const place = event.venue_name ?? event.municipality;
  const description =
    `Het weer tijdens ${event.name} (${formatEventDates(event.start_date, event.end_date)}` +
    `${place ? `, ${place}` : ""}): live regenradar, minutenvoorspelling en de meerdaagse verwachting, op basis van KNMI open data.`;
  const url = `${SITE_URL}/evenement/${event.slug}`;
  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:type", content: "website" },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:locale", content: "nl_NL" },
  ];
}

/**
 * JSON.stringify for inline <script type="application/ld+json"> use: escapes
 * `<` so researched/LLM text can never close the script tag (XSS).
 */
export function serializeJsonLd(value: object): string {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

/** schema.org graph: always an Event; adds a FAQPage when Q&As exist. */
export function eventJsonLd(event: WeatherEvent): object[] {
  const eventLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": event.kind === "sport" ? "SportsEvent" : "Festival",
    name: event.name,
    startDate: event.start_date,
    endDate: event.end_date,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: event.venue_name ?? event.municipality ?? event.name,
      address: {
        "@type": "PostalAddress",
        addressLocality: event.municipality ?? undefined,
        addressCountry: "NL",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: event.lat,
        longitude: event.lon,
      },
    },
    url: `${SITE_URL}/evenement/${event.slug}`,
  };
  if (event.website) eventLd.sameAs = [event.website];
  if (event.description_nl) eventLd.description = event.description_nl;

  const graph: object[] = [eventLd];
  if (event.faq.length > 0) {
    graph.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: event.faq.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    });
  }
  return graph;
}
