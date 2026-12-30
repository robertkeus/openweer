/**
 * Texts for the event pages: dates, meta tags, the weather of earlier years
 * and schema.org. Kept free of React so they unit-test cheaply.
 */

import type { WeatherEvent } from "~/lib/api";
import {
  brandedTitle,
  breadcrumbNode,
  faqNode,
  type MetaDescriptor,
  pageMeta,
  type Question,
  SITE_NAME,
  SITE_URL,
  siteNodes,
} from "./seo";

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

/** "Pinkpop" for "Pinkpop 2027", "Oud en nieuw" for "Oud en nieuw 2026-2027". */
export function withoutYear(name: string): string {
  return name.replace(/ \d{4}(-\d{4})?$/, "");
}

export function eventMeta(event: WeatherEvent): MetaDescriptor[] {
  return pageMeta({
    title: eventTitle(event.name),
    description: eventDescription(event),
    path: `/evenement/${event.slug}`,
  });
}

const TITLE_MAX = 60;
const DESCRIPTION_MAX = 160;

function eventTitle(name: string): string {
  const title = `Weer ${name}: verwachting en regenradar`;
  if (title.length <= TITLE_MAX) return brandedTitle(title);
  const short = `Weer ${name} | ${SITE_NAME}`;
  return short.length <= TITLE_MAX ? short : `Weer ${name}`;
}

function eventDescription(event: WeatherEvent): string {
  const dates = formatEventDates(event.start_date, event.end_date);
  const place =
    event.kind === "national" ? null : (event.municipality ?? event.venue_name);
  const rest = event.history
    ? "live regenradar, de verwachting per dag en hoe het weer in eerdere jaren was."
    : "live regenradar, regen per vijf minuten en de verwachting per dag, met data van het KNMI.";
  const full = `${event.name} is op ${dates}${place ? ` in ${place}` : ""}: ${rest}`;
  return full.length <= DESCRIPTION_MAX
    ? full
    : `${event.name}, ${dates}: ${rest}`;
}

/** What KNMI measured on these days before, as a question and its answer. */
export function historyQuestion(event: WeatherEvent): Question | null {
  const { history } = event;
  if (!history) return null;
  const name = withoutYear(event.name);
  const period =
    history.basis === "easter"
      ? `De meetdagen voor ${name} schuiven elk jaar mee met Pasen.`
      : `Voor ${name} vergelijken we elk jaar de metingen van ${formatEventRange(event.start_date, event.end_date).replace(/\.$/, "")}.`;
  const warmth = history.avg_max_c.toFixed(1).replace(".", ",");
  return {
    question: `Wat voor weer is het meestal bij ${name}?`,
    answer:
      `${period} In ${history.station} was de maximumtemperatuur op die dagen de afgelopen ${history.years.length} jaar gemiddeld ${warmth} graden. ` +
      `Op ${history.dry_days_pct} procent van de dagen viel er minder dan 1 millimeter regen. ` +
      `Dat zijn metingen van eerdere jaren en geen verwachting voor deze keer.`,
  };
}

const SCHEMA_TYPE: Record<WeatherEvent["kind"], string | null> = {
  sport: "SportsEvent",
  festival: "Festival",
  cultural: "Event",
  // A public holiday is a date, not an event you can visit.
  national: null,
};

export function eventNodes(event: WeatherEvent): object[] {
  const past = historyQuestion(event);
  const questions = past ? [...event.faq, past] : event.faq;
  return [
    ...siteNodes(),
    ...eventNode(event),
    breadcrumbNode(eventCrumbs(event)),
    ...(questions.length > 0 ? [faqNode(questions)] : []),
  ];
}

export function eventCrumbs(event: WeatherEvent) {
  return [
    { name: "Radar", path: "/" },
    { name: "Evenementen", path: "/evenementen" },
    { name: withoutYear(event.name), path: `/evenement/${event.slug}` },
  ];
}

function eventNode(event: WeatherEvent): object[] {
  const type = SCHEMA_TYPE[event.kind];
  if (!type) return [];
  return [
    {
      "@type": type,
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
      sameAs: event.website ? [event.website] : undefined,
      description: event.description_nl ?? undefined,
    },
  ];
}

const SUMMER = [5, 6, 7, 8, 9];
const WINTER = [11, 12, 1, 2, 3];

/** The two articles that fit the season of the event. */
export function articlesFor(
  startDate: string,
): readonly { path: string; label: string }[] {
  const month = Number(startDate.slice(5, 7));
  const season = SUMMER.includes(month)
    ? [
        { path: "/kennis/onweer", label: "Wat doe je bij onweer?" },
        { path: "/kennis/hittegolf", label: "Wanneer is het een hittegolf?" },
      ]
    : WINTER.includes(month)
      ? [
          { path: "/kennis/ijzel", label: "Wat is ijzel?" },
          { path: "/kennis/windkracht", label: "Wat betekent windkracht?" },
        ]
      : [
          { path: "/kennis/windkracht", label: "Wat betekent windkracht?" },
          {
            path: "/kennis/klimaat-nederland",
            label: "Het weer per maand in Nederland",
          },
        ];
  return [
    ...season,
    { path: "/kennis/regenradar", label: "Hoe betrouwbaar is de regenradar?" },
  ];
}
