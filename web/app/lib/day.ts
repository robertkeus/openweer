/**
 * Pure helpers for days and hours: dates, conditions and the figures that
 * summarise a day.
 */

import type { Lang } from "~/i18n/languages";
import { daysTexts } from "~/i18n/texts/days";
import type { ConditionKind, DailyForecast, HourlySlot } from "~/lib/api";
import { formatDate, formatFixed, formatPercent } from "~/lib/format";
import { DUTCH_TIME, type TimeZone } from "./time-zone";

/** Slots whose `time` falls on the given `yyyy-MM-dd` date where the place is. */
export function slotsForDate(
  slots: readonly HourlySlot[],
  isoDate: string,
  timeZone: TimeZone = DUTCH_TIME,
): HourlySlot[] {
  const target = isoDate;
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return slots.filter((s) => {
    const d = new Date(s.time);
    if (Number.isNaN(d.getTime())) return false;
    return formatter.format(d) === target;
  });
}

/** "yyyy-MM-dd" for today, where the place is. */
export function todayIso(timeZone: TimeZone = DUTCH_TIME): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** "yyyy-MM-dd" for tomorrow, where the place is. */
export function tomorrowIso(timeZone: TimeZone = DUTCH_TIME): string {
  const t = new Date(Date.now() + 86_400_000);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(t);
}

/** "Zaterdag" for a yyyy-MM-dd date. */
export function weekdayOf(isoDate: string, lang: Lang): string {
  const d = parseIsoDate(isoDate);
  if (!d) return isoDate;
  return formatDate(d, lang, { timeZone: DUTCH_TIME, weekday: "long" }).replace(
    /^./,
    (c) => c.toUpperCase(),
  );
}

/** "17 mei" for a yyyy-MM-dd date. */
export function monthDayOf(
  isoDate: string,
  lang: Lang,
  month: "long" | "short" = "long",
): string {
  const d = parseIsoDate(isoDate);
  if (!d) return "";
  return formatDate(d, lang, { timeZone: DUTCH_TIME, day: "numeric", month });
}

/** Parses a "yyyy-MM-dd" string as noon UTC: the same day on every clock here. */
function parseIsoDate(isoDate: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!m) return null;
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12));
}

export function fmtTemp(c: number | null | undefined): string {
  if (c === null || c === undefined) return "—";
  // Just below zero rounds to "-0".
  return `${c.toFixed(0).replace(/^-0$/, "0").replace("-", "−")}°`;
}

export function wmoToCondition(code: number | null | undefined): ConditionKind {
  if (code === null || code === undefined) return "unknown";
  if (code === 0) return "clear";
  if (code <= 3) return "partly-cloudy";
  if (code === 45 || code === 48) return "fog";
  if (code >= 51 && code <= 57) return "drizzle";
  if (code >= 61 && code <= 67) return "rain";
  if (code >= 71 && code <= 77) return "snow";
  if (code >= 80 && code <= 82) return "rain";
  if (code === 85 || code === 86) return "snow";
  if (code >= 95) return "thunder";
  return "cloudy";
}

export function conditionLabel(kind: ConditionKind, lang: Lang): string {
  return daysTexts[lang].condition[kind];
}

const COMPASS = ["N", "NO", "O", "ZO", "Z", "ZW", "W", "NW"];

/** What the Dutch letters are in the other languages. */
const COMPASS_LETTERS: Record<Lang, Record<string, string>> = {
  nl: {},
  en: { O: "E", Z: "S" },
  fr: { O: "E", Z: "S", W: "O" },
  de: { Z: "S" },
};

/** "ZW" as "SW", "SO" (French) or "SW": for the bearings the API sends. */
export function translateCompass(dutch: string, lang: Lang): string {
  return dutch.replace(/[OZW]/g, (c) => COMPASS_LETTERS[lang][c] ?? c);
}

export function compassFor(
  deg: number | null | undefined,
  lang: Lang,
): string | null {
  if (deg === null || deg === undefined) return null;
  const normalised = ((deg % 360) + 360) % 360;
  const idx = Math.floor((normalised + 22.5) / 45) % 8;
  return translateCompass(COMPASS[idx], lang);
}

/** "HH" (24h) where the place is. */
export function hourOfSlot(
  slot: Pick<HourlySlot, "time">,
  timeZone: TimeZone = DUTCH_TIME,
): number {
  const d = new Date(slot.time);
  if (Number.isNaN(d.getTime())) return -1;
  const fmt = new Intl.DateTimeFormat("nl-NL", {
    timeZone,
    hour: "2-digit",
    hour12: false,
  });
  return Number.parseInt(fmt.format(d), 10);
}

export function formatHHmmFromIso(
  iso: string | null | undefined,
): string | null {
  if (!iso) return null;
  // Open-Meteo emits sunrise/sunset as "yyyy-MM-ddTHH:mm" with no tz; just slice.
  const t = iso.indexOf("T");
  if (t < 0) return null;
  return iso.slice(t + 1, t + 6);
}

export function parseHourFromIso(
  iso: string | null | undefined,
): number | null {
  const hhmm = formatHHmmFromIso(iso);
  if (!hhmm) return null;
  const h = Number.parseInt(hhmm.slice(0, 2), 10);
  return Number.isFinite(h) ? h : null;
}

/** "Donderdag" for the strip; today and tomorrow by name. */
export function dayName(
  day: DailyForecast,
  lang: Lang,
  timeZone: TimeZone = DUTCH_TIME,
): string {
  if (day.date === todayIso(timeZone)) return daysTexts[lang].today;
  if (day.date === tomorrowIso(timeZone)) return daysTexts[lang].tomorrow;
  return weekdayOf(day.date, lang);
}

/** "22 juli", with the weekday where the name does not already say it. */
export function dayDate(
  day: DailyForecast,
  lang: Lang,
  month: "long" | "short" = "long",
  timeZone: TimeZone = DUTCH_TIME,
): string {
  const date = monthDayOf(day.date, lang, month);
  const named =
    day.date === todayIso(timeZone) || day.date === tomorrowIso(timeZone);
  const parsed = named ? parseIsoDate(day.date) : null;
  if (!parsed) return date;
  return `${formatDate(parsed, lang, { timeZone: DUTCH_TIME, weekday: "short" })} ${date}`;
}

/** "1,7 mm verwacht" or "Geen regen verwacht", from the hours when we have them. */
export function rainSummary(
  day: DailyForecast,
  slots: readonly HourlySlot[],
  lang: Lang,
): string {
  const t = daysTexts[lang];
  const total = slots.length
    ? slots.reduce((sum, s) => sum + (s.precipitation_mm ?? 0), 0)
    : day.precipitation_sum_mm;
  if (total === null) return t.rainUnknown;
  return total >= 0.1
    ? t.rainExpected(formatFixed(total, lang))
    : t.noRainExpected;
}

export interface DayFact {
  name: string;
  value: string;
  note: string;
}

/** Wind, humidity, UV and sun: the four figures under a day. */
export function dayFacts(
  day: DailyForecast,
  slots: readonly HourlySlot[],
  lang: Lang,
): DayFact[] {
  const t = daysTexts[lang];
  const percent = (value: number) => formatPercent(value, lang);
  const wind = maxOf(slots.map((s) => s.wind_speed_kph)) ?? day.wind_max_kph;
  const gust = maxOf(slots.map((s) => s.wind_gusts_kph));
  const compass = compassFor(
    circularMean(slots.map((s) => s.wind_direction_deg)) ??
      day.wind_direction_deg,
    lang,
  );
  const humidity = present(slots.map((s) => s.relative_humidity_pct));
  const uv = maxOf(slots.map((s) => s.uv_index));
  const sunset = formatHHmmFromIso(day.sunset);
  return [
    {
      name: t.wind,
      value: wind === null ? "—" : t.windSpeed(Math.round(wind)),
      note: [compass, gust ? t.gusts(Math.round(gust)) : null]
        .filter(Boolean)
        .join(", "),
    },
    {
      name: t.humidity,
      value: humidity.length
        ? percent(
            Math.round(humidity.reduce((a, b) => a + b, 0) / humidity.length),
          )
        : "—",
      note: humidity.length
        ? t.range(
            percent(Math.min(...humidity)),
            percent(Math.max(...humidity)),
          )
        : "",
    },
    {
      name: t.uv,
      value: uv === null ? "—" : `${Math.round(uv)}`,
      note: uvWord(uv, lang),
    },
    {
      name: t.sun,
      value: formatHHmmFromIso(day.sunrise) ?? "—",
      note: sunset ? t.sunset(sunset) : "",
    },
  ];
}

function uvWord(uv: number | null, lang: Lang): string {
  const word = daysTexts[lang].uvWord;
  if (uv === null) return "";
  if (uv < 3) return word.low;
  if (uv < 6) return word.moderate;
  if (uv < 8) return word.high;
  return uv < 11 ? word.veryHigh : word.extreme;
}

function present(values: readonly (number | null)[]): number[] {
  return values.filter((v): v is number => v !== null);
}

function maxOf(values: readonly (number | null)[]): number | null {
  const clean = present(values);
  return clean.length ? Math.max(...clean) : null;
}

/** Mean of compass bearings, so 350 and 10 average to north. */
function circularMean(values: readonly (number | null)[]): number | null {
  const clean = present(values);
  if (!clean.length) return null;
  const rad = clean.map((deg) => (deg * Math.PI) / 180);
  const mean = Math.atan2(
    rad.reduce((a, r) => a + Math.sin(r), 0),
    rad.reduce((a, r) => a + Math.cos(r), 0),
  );
  return (Math.round((mean * 180) / Math.PI) + 360) % 360;
}
