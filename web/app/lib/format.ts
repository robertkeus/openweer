/**
 * Number and time formatting per language. Intentionally tiny — no Intl
 * wrappers leak into components. Times are those of the place, Dutch by default.
 */

import { type Lang, LANGUAGE } from "~/i18n/languages";
import { DUTCH_TIME, type TimeZone } from "./time-zone";

/** "5,2": one decimal, with the comma or point of the language. */
export function formatMm(mm: number, lang: Lang): string {
  return new Intl.NumberFormat(LANGUAGE[lang].locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(mm);
}

/** "36,4": a figure with a fixed number of decimals. */
export function formatFixed(value: number, lang: Lang, decimals = 1): string {
  return decimalMark(value.toFixed(decimals), lang);
}

/** "0.5" as "0,5" where the language writes a comma. */
export function decimalMark(value: string, lang: Lang): string {
  return lang === "en" ? value : value.replace(".", ",");
}

/** "80%" in Dutch and English, "80 %" in French and German. */
export function formatPercent(value: number, lang: Lang): string {
  return lang === "nl" || lang === "en" ? `${value}%` : `${value}\u00a0%`;
}

/** Dates as Intl writes them, but French says "1er juillet". */
export function formatDate(
  date: Date,
  lang: Lang,
  options: Intl.DateTimeFormatOptions,
): string {
  const format = new Intl.DateTimeFormat(LANGUAGE[lang].locale, options);
  if (lang !== "fr") return format.format(date);
  return format
    .formatToParts(date)
    .map((p) => (p.type === "day" && p.value === "1" ? "1er" : p.value))
    .join("");
}

/** "dinsdag 20 juli" where the place is. */
export function formatDay(
  date: Date,
  lang: Lang,
  timeZone: TimeZone = DUTCH_TIME,
): string {
  return formatDate(date, lang, {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone,
  });
}

/** "29 december 2026" for a yyyy-MM-dd date. */
export function formatFullDate(isoDate: string, lang: Lang): string {
  return formatDate(new Date(`${isoDate}T00:00:00Z`), lang, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Verdict matching the convention from popular rain radar companies: dry / light / moderate / heavy. */
export type RainVerdict = "droog" | "licht" | "matig" | "zwaar";

const THRESHOLDS: ReadonlyArray<readonly [number, RainVerdict]> = [
  [0.1, "droog"],
  [1.0, "licht"],
  [5.0, "matig"],
  [Infinity, "zwaar"],
];

export function rainVerdict(mmPerHour: number): RainVerdict {
  for (const [upper, verdict] of THRESHOLDS) {
    if (mmPerHour < upper) return verdict;
  }
  return "zwaar";
}

/** "06:30": local time from an ISO timestamp, written the same in every language. */
export function formatHm(iso: string, timeZone: TimeZone = DUTCH_TIME): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat("nl-NL", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone,
  }).format(date);
}
