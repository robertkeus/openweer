/** The climate of a city, ready to read: the figures written out per language. */

import { type Lang, LANGUAGE } from "~/i18n/languages";
import { placeTexts } from "~/i18n/texts/place";
import { formatFixed, formatFullDate } from "~/lib/format";
import type { Country } from "~/lib/locations";
import { type CityFigures, FIGURES } from "./figures";
import { BELGIAN_FIGURES } from "./figures-belgium";
import { BRITISH_FIGURES } from "./figures-britain";
import { GERMAN_FIGURES } from "./figures-germany";
import { CITY_TEXTS } from "./texts";
import { BELGIAN_TEXTS } from "./texts-belgium";
import { BRITISH_TEXTS } from "./texts-britain";
import { GERMAN_TEXTS } from "./texts-germany";

export interface CityClimate {
  country: Country;
  /** Who measures, and where: "KNMI, Schiphol". */
  source: string;
  text: string;
  /** Where the figures come from and what is missing. */
  basis: string;
  figures: readonly { name: string; value: string }[];
}

const has = <T extends object>(
  record: T,
  slug: string,
): slug is keyof T & string => Object.hasOwn(record, slug);

export function climateOf(slug: string, lang: Lang): CityClimate | null {
  const t = placeTexts[lang].climate;
  if (has(FIGURES, slug)) {
    const figures = FIGURES[slug];
    return {
      country: "nl",
      source: `KNMI, ${figures.station}`,
      text: CITY_TEXTS[lang][slug],
      basis: t.basis,
      figures: figuresIn(figures, lang),
    };
  }
  if (has(BELGIAN_FIGURES, slug)) {
    const figures: CityFigures = BELGIAN_FIGURES[slug];
    return {
      country: "be",
      source: `${t.belgianInstitute}, ${figures.station}`,
      text: BELGIAN_TEXTS[lang][slug],
      basis: figures.rainMm ? t.basisBelgium : `${t.basisBelgium} ${t.noRain}`,
      figures: figuresIn(figures, lang),
    };
  }
  if (has(GERMAN_FIGURES, slug)) {
    const figures: CityFigures = GERMAN_FIGURES[slug];
    return {
      country: "de",
      source: `DWD, ${figures.station}`,
      text: GERMAN_TEXTS[lang][slug],
      basis: figures.hottest
        ? `${t.basisGermany} ${t.germanRecords}`
        : t.basisGermany,
      figures: figuresIn(figures, lang),
    };
  }
  if (has(BRITISH_FIGURES, slug)) {
    const figures: CityFigures = BRITISH_FIGURES[slug];
    return {
      country: "gb",
      source: `Met Office, ${figures.station}`,
      text: BRITISH_TEXTS[lang][slug],
      basis: t.basisBritain,
      figures: figuresIn(figures, lang),
    };
  }
  return null;
}

/** The figures a station has, in the order we show them. */
function figuresIn(c: CityFigures, lang: Lang): CityClimate["figures"] {
  const t = placeTexts[lang].climate;
  const degrees = (value: number) =>
    `${formatFixed(value, lang).replace("-", "−")} °C`;
  const month = (m: CityFigures["wettest"]) =>
    m && `${monthName(m.month, lang)}, ${m.mm} mm`;
  const day = (
    extreme: CityFigures["wettestDay"],
    write: (value: number) => string,
  ) =>
    extreme && t.on(write(extreme.value), formatFullDate(extreme.date, lang));
  const rows: [string, string | undefined][] = [
    [t.mean, degrees(c.meanC)],
    [t.rain, c.rainMm === undefined ? undefined : `${c.rainMm} mm`],
    [t.rainDays, c.rainDays?.toString()],
    [t.sun, c.sunHours === undefined ? undefined : t.hours(c.sunHours)],
    [t.summerDays, c.summerDays?.toString()],
    [t.tropicalDays, c.tropicalDays?.toString()],
    [t.frostDays, c.frostDays?.toString()],
    [t.wettest, month(c.wettest)],
    [t.driest, month(c.driest)],
    [t.hottest, day(c.hottest, degrees)],
    [t.coldest, day(c.coldest, degrees)],
    [t.wettestDay, day(c.wettestDay, (mm) => `${formatFixed(mm, lang)} mm`)],
  ];
  return rows.flatMap(([name, value]) =>
    value === undefined ? [] : [{ name, value }],
  );
}

function monthName(month: number, lang: Lang): string {
  return new Intl.DateTimeFormat(LANGUAGE[lang].locale, {
    month: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2000, month - 1)));
}
