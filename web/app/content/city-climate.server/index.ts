/** The climate of a city, ready to read: the figures written out per language. */

import { type Lang, LANGUAGE } from "~/i18n/languages";
import { placeTexts } from "~/i18n/texts/place";
import { formatFixed, formatFullDate } from "~/lib/format";
import { type City, type CityFigures, FIGURES } from "./figures";
import { CITY_TEXTS } from "./texts";

export type CityClimate = Record<keyof CityFigures | "text", string>;

function isCity(slug: string): slug is City {
  return slug in FIGURES;
}

export function climateOf(slug: string, lang: Lang): CityClimate | null {
  if (!isCity(slug)) return null;
  const figures: CityFigures = FIGURES[slug];
  const t = placeTexts[lang].climate;
  const degrees = (value: number) =>
    `${formatFixed(value, lang).replace("-", "−")} °C`;
  const month = (m: CityFigures["wettest"]) =>
    `${monthName(m.month, lang)}, ${m.mm} mm`;
  const on = (value: string, date: string) =>
    t.on(value, formatFullDate(date, lang));
  return {
    station: figures.station,
    text: CITY_TEXTS[lang][slug],
    meanC: degrees(figures.meanC),
    rainMm: `${figures.rainMm} mm`,
    sunHours: t.hours(figures.sunHours),
    summerDays: `${figures.summerDays}`,
    tropicalDays: `${figures.tropicalDays}`,
    frostDays: `${figures.frostDays}`,
    wettest: month(figures.wettest),
    driest: month(figures.driest),
    hottest: on(degrees(figures.hottest.value), figures.hottest.date),
    coldest: on(degrees(figures.coldest.value), figures.coldest.date),
    wettestDay: on(
      `${formatFixed(figures.wettestDay.value, lang)} mm`,
      figures.wettestDay.date,
    ),
  };
}

function monthName(month: number, lang: Lang): string {
  return new Intl.DateTimeFormat(LANGUAGE[lang].locale, {
    month: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2000, month - 1)));
}
