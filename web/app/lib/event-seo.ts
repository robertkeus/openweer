/**
 * Texts for the event pages: dates, meta tags, the weather of earlier years
 * and schema.org. Kept free of React so they unit-test cheaply. An event has
 * one name on every page; its description is Dutch without a translation.
 */

import { type Lang, SITE_NAME } from "~/i18n/languages";
import { pageUrl, type Site } from "~/i18n/site";
import { eventsTexts } from "~/i18n/texts/events";
import { siteTexts } from "~/i18n/texts/site";
import type { FaqItem, WeatherEvent } from "~/lib/api";
import { formatDate, formatFixed } from "./format";
import { localName } from "./locations";
import {
  brandedTitle,
  breadcrumbNode,
  type Crumb,
  faqNode,
  type MetaDescriptor,
  pageMeta,
  type Question,
  siteNodes,
} from "./seo";

/** "19 – 21 juni 2026" (or "19 juni 2026" for one-day events). */
export function formatEventDates(
  startIso: string,
  endIso: string,
  lang: Lang,
): string {
  const start = new Date(`${startIso}T12:00:00`);
  const end = new Date(`${endIso}T12:00:00`);
  const full = (date: Date) =>
    formatDate(date, lang, { day: "numeric", month: "long", year: "numeric" });
  if (startIso === endIso) return full(start);
  if (
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth()
  ) {
    return `${eventsTexts[lang].firstDay(start.getDate())} – ${full(end)}`;
  }
  return `${full(start)} – ${full(end)}`;
}

/** "20 t/m 23 juli", "31 juli t/m 8 aug." or "19 sept.": for lists, without the year. */
export function formatEventRange(
  startIso: string,
  endIso: string,
  lang: Lang,
): string {
  const start = new Date(`${startIso}T12:00:00`);
  const end = new Date(`${endIso}T12:00:00`);
  const short = (date: Date) =>
    formatDate(date, lang, { day: "numeric", month: "short" });
  if (startIso === endIso) return short(start);
  const sameMonth = start.getMonth() === end.getMonth();
  const t = eventsTexts[lang];
  return t.range(
    sameMonth ? t.firstDay(start.getDate()) : short(start),
    short(end),
  );
}

/** "Pinkpop" for "Pinkpop 2027", "Oud en nieuw" for "Oud en nieuw 2026-2027". */
export function withoutYear(name: string): string {
  return name.replace(/ \d{4}(-\d{4})?$/, "");
}

interface EventText {
  lang: Lang;
  description: string | null;
  faq: readonly FaqItem[];
}

/** What we say about the event, in the language of the page when we can. */
export function textOf(event: WeatherEvent, lang: Lang): EventText {
  const translated = event.translations[lang];
  return translated
    ? { lang, ...translated }
    : { lang: "nl", description: event.description_nl, faq: event.faq };
}

/** Where the Dutch page of the event lives: openweer.be for a Belgian one. */
function homeSiteOf(event: WeatherEvent): Site {
  return event.country === "be" ? "be" : "nl";
}

/** The home address of an event's page. */
export function eventUrl(event: WeatherEvent, lang: Lang): string {
  return pageUrl(lang, `/evenement/${event.slug}`, homeSiteOf(event));
}

export function eventMeta(event: WeatherEvent, lang: Lang): MetaDescriptor[] {
  return pageMeta({
    title: eventTitle(event.name, lang),
    description: eventDescription(event, lang),
    path: `/evenement/${event.slug}`,
    lang,
    site: homeSiteOf(event),
  });
}

const TITLE_MAX = 60;
const DESCRIPTION_MAX = 160;

function eventTitle(name: string, lang: Lang): string {
  const t = eventsTexts[lang];
  const title = t.pageTitle(name);
  if (title.length <= TITLE_MAX) return brandedTitle(title, lang);
  const short = `${t.shortTitle(name)} | ${SITE_NAME[lang]}`;
  return short.length <= TITLE_MAX ? short : t.shortTitle(name);
}

function eventDescription(event: WeatherEvent, lang: Lang): string {
  const t = eventsTexts[lang];
  const dates = formatEventDates(event.start_date, event.end_date, lang);
  const place =
    event.kind === "national" ? null : (event.municipality ?? event.venue_name);
  const rest = event.history ? t.withHistory : t.withoutHistory;
  const full = t.pageDescription(event.name, dates, place, rest);
  return full.length <= DESCRIPTION_MAX
    ? full
    : t.shortDescription(event.name, dates, rest);
}

/** What was measured on these days before, as a question and its answer. */
export function historyQuestion(
  event: WeatherEvent,
  lang: Lang,
): Question | null {
  const { history } = event;
  if (!history) return null;
  const t = eventsTexts[lang].past;
  const name = withoutYear(event.name);
  const dates = formatEventRange(event.start_date, event.end_date, lang);
  return {
    question: t.question(name),
    answer: [
      history.basis === "easter"
        ? t.easter(name)
        : t.sameDays(name, dates.replace(/\.$/, "")),
      t.warmth(
        localName(history.station, lang),
        history.years.length,
        formatFixed(history.avg_max_c, lang),
      ),
      t.dry(history.dry_days_pct),
      t.caution,
    ].join(" "),
  };
}

const SCHEMA_TYPE: Record<WeatherEvent["kind"], string | null> = {
  sport: "SportsEvent",
  festival: "Festival",
  cultural: "Event",
  // A public holiday is a date, not an event you can visit.
  national: null,
};

export function eventNodes(event: WeatherEvent, lang: Lang): object[] {
  const past = historyQuestion(event, lang);
  const { faq } = textOf(event, lang);
  const questions = past ? [...faq, past] : faq;
  const site = homeSiteOf(event);
  return [
    ...siteNodes(lang, site),
    ...eventNode(event, lang),
    breadcrumbNode(eventCrumbs(event, lang), lang, site),
    ...(questions.length > 0 ? [faqNode(questions)] : []),
  ];
}

export function eventCrumbs(event: WeatherEvent, lang: Lang): Crumb[] {
  const t = siteTexts[lang].menu;
  return [
    { name: t.radar, path: "/" },
    { name: t.events, path: "/evenementen" },
    { name: withoutYear(event.name), path: `/evenement/${event.slug}` },
  ];
}

function eventNode(event: WeatherEvent, lang: Lang): object[] {
  const type = SCHEMA_TYPE[event.kind];
  if (!type) return [];
  return [
    {
      "@type": type,
      name: event.name,
      startDate: event.start_date,
      endDate: event.end_date,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: {
        "@type": "Place",
        name: event.venue_name ?? event.municipality ?? event.name,
        address: {
          "@type": "PostalAddress",
          addressLocality: event.municipality ?? undefined,
          addressCountry: event.country.toUpperCase(),
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: event.lat,
          longitude: event.lon,
        },
      },
      url: eventUrl(event, lang),
      sameAs: event.website ? [event.website] : undefined,
      description: textOf(event, lang).description ?? undefined,
    },
  ];
}

const SUMMER = [5, 6, 7, 8, 9];
const WINTER = [11, 12, 1, 2, 3];

/** The articles that fit the season of the event, and its country. */
export function articlesFor(
  event: Pick<WeatherEvent, "start_date" | "country">,
  lang: Lang,
): readonly { path: string; label: string }[] {
  const month = Number(event.start_date.slice(5, 7));
  const t = eventsTexts[lang].articles;
  const windkracht = { path: "/kennis/windkracht", label: t.windkracht };
  const season = SUMMER.includes(month)
    ? [
        { path: "/kennis/onweer", label: t.onweer },
        { path: "/kennis/hittegolf", label: t.hittegolf },
      ]
    : WINTER.includes(month)
      ? [{ path: "/kennis/ijzel", label: t.ijzel }, windkracht]
      : event.country === "nl"
        ? [windkracht, { path: "/kennis/klimaat-nederland", label: t.klimaat }]
        : [windkracht];
  return [...season, { path: "/kennis/regenradar", label: t.regenradar }];
}
