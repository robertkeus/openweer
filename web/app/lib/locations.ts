/**
 * The cities with a page of their own, in the Netherlands, Belgium, Germany and
 * the United Kingdom.
 * Names are Dutch; localName has the others. The API knows the same list
 * (api/routes/_chat_prompt.py); any other place is found through Nominatim.
 */

import type { Lang } from "~/i18n/languages";

export interface Location {
  slug: string;
  name: string;
  lat: number;
  lon: number;
}

/** Each has a site of its own, see i18n/site.ts. */
export type Country = "nl" | "be" | "de" | "gb";

const AMSTERDAM: Location = {
  slug: "amsterdam",
  name: "Amsterdam",
  lat: 52.37,
  lon: 4.89,
};

const BRUSSELS: Location = {
  slug: "brussel",
  name: "Brussel",
  lat: 50.85,
  lon: 4.35,
};

const BERLIN: Location = {
  slug: "berlin",
  name: "Berlijn",
  lat: 52.52,
  lon: 13.4,
};

const LONDON: Location = {
  slug: "london",
  name: "Londen",
  lat: 51.51,
  lon: -0.13,
};

/** Where the radar looks until someone chooses a place. */
export const DEFAULT_LOCATION: Readonly<Record<Country, Location>> = {
  nl: AMSTERDAM,
  be: BRUSSELS,
  de: BERLIN,
  gb: LONDON,
};

export const LOCATIONS: Readonly<Record<Country, readonly Location[]>> = {
  nl: [
    AMSTERDAM,
    { slug: "rotterdam", name: "Rotterdam", lat: 51.92, lon: 4.48 },
    { slug: "den-haag", name: "Den Haag", lat: 52.07, lon: 4.3 },
    { slug: "utrecht", name: "Utrecht", lat: 52.09, lon: 5.12 },
    { slug: "eindhoven", name: "Eindhoven", lat: 51.44, lon: 5.48 },
    { slug: "groningen", name: "Groningen", lat: 53.22, lon: 6.57 },
    { slug: "maastricht", name: "Maastricht", lat: 50.85, lon: 5.69 },
    { slug: "arnhem", name: "Arnhem", lat: 51.98, lon: 5.91 },
    { slug: "tilburg", name: "Tilburg", lat: 51.55, lon: 5.09 },
    { slug: "leeuwarden", name: "Leeuwarden", lat: 53.2, lon: 5.79 },
    { slug: "middelburg", name: "Middelburg", lat: 51.5, lon: 3.61 },
    { slug: "enschede", name: "Enschede", lat: 52.22, lon: 6.89 },
  ],
  be: [
    BRUSSELS,
    { slug: "antwerpen", name: "Antwerpen", lat: 51.22, lon: 4.4 },
    { slug: "gent", name: "Gent", lat: 51.05, lon: 3.72 },
    { slug: "brugge", name: "Brugge", lat: 51.21, lon: 3.22 },
    { slug: "leuven", name: "Leuven", lat: 50.88, lon: 4.7 },
    { slug: "hasselt", name: "Hasselt", lat: 50.93, lon: 5.34 },
    { slug: "kortrijk", name: "Kortrijk", lat: 50.83, lon: 3.26 },
    { slug: "oostende", name: "Oostende", lat: 51.23, lon: 2.92 },
    { slug: "luik", name: "Luik", lat: 50.63, lon: 5.57 },
    { slug: "charleroi", name: "Charleroi", lat: 50.41, lon: 4.44 },
    { slug: "namen", name: "Namen", lat: 50.47, lon: 4.87 },
    { slug: "bergen", name: "Bergen", lat: 50.45, lon: 3.95 },
  ],
  de: [
    BERLIN,
    { slug: "hamburg", name: "Hamburg", lat: 53.55, lon: 9.99 },
    { slug: "muenchen", name: "München", lat: 48.14, lon: 11.58 },
    { slug: "koeln", name: "Keulen", lat: 50.94, lon: 6.96 },
    { slug: "frankfurt", name: "Frankfurt", lat: 50.11, lon: 8.68 },
    { slug: "stuttgart", name: "Stuttgart", lat: 48.78, lon: 9.18 },
    { slug: "duesseldorf", name: "Düsseldorf", lat: 51.23, lon: 6.78 },
    { slug: "leipzig", name: "Leipzig", lat: 51.34, lon: 12.37 },
    { slug: "dortmund", name: "Dortmund", lat: 51.51, lon: 7.47 },
    { slug: "essen", name: "Essen", lat: 51.46, lon: 7.01 },
    { slug: "bremen", name: "Bremen", lat: 53.08, lon: 8.81 },
    { slug: "dresden", name: "Dresden", lat: 51.05, lon: 13.74 },
    { slug: "hannover", name: "Hannover", lat: 52.37, lon: 9.73 },
    { slug: "nuernberg", name: "Neurenberg", lat: 49.45, lon: 11.08 },
    { slug: "muenster", name: "Münster", lat: 51.96, lon: 7.63 },
    { slug: "freiburg", name: "Freiburg", lat: 48, lon: 7.85 },
  ],
  gb: [
    LONDON,
    { slug: "birmingham", name: "Birmingham", lat: 52.48, lon: -1.9 },
    { slug: "manchester", name: "Manchester", lat: 53.48, lon: -2.24 },
    { slug: "glasgow", name: "Glasgow", lat: 55.86, lon: -4.25 },
    { slug: "edinburgh", name: "Edinburgh", lat: 55.95, lon: -3.19 },
    { slug: "liverpool", name: "Liverpool", lat: 53.41, lon: -2.98 },
    { slug: "leeds", name: "Leeds", lat: 53.8, lon: -1.55 },
    { slug: "bristol", name: "Bristol", lat: 51.45, lon: -2.59 },
    { slug: "sheffield", name: "Sheffield", lat: 53.38, lon: -1.47 },
    { slug: "cardiff", name: "Cardiff", lat: 51.48, lon: -3.18 },
    { slug: "belfast", name: "Belfast", lat: 54.6, lon: -5.93 },
    { slug: "newcastle", name: "Newcastle", lat: 54.97, lon: -1.61 },
    { slug: "nottingham", name: "Nottingham", lat: 52.95, lon: -1.15 },
    { slug: "southampton", name: "Southampton", lat: 50.9, lon: -1.4 },
    { slug: "plymouth", name: "Plymouth", lat: 50.37, lon: -4.14 },
    { slug: "aberdeen", name: "Aberdeen", lat: 57.15, lon: -2.1 },
  ],
};

export const KNOWN_LOCATIONS: readonly Location[] = [
  ...LOCATIONS.nl,
  ...LOCATIONS.be,
  ...LOCATIONS.de,
  ...LOCATIONS.gb,
];

/** Whether this is the address of a Belgian city: "/locatie/gent". */
export function isBelgianPlace(path: string): boolean {
  return countryOfPlace(path.replace(/^\/locatie\//, "")) === "be";
}

/** Cities and stations with a name of their own in another language. */
const LOCAL_NAMES: Readonly<Record<string, Partial<Record<Lang, string>>>> = {
  "Den Haag": { en: "The Hague", fr: "La Haye" },
  Groningen: { fr: "Groningue" },
  Middelburg: { fr: "Middelbourg" },
  Brussel: { en: "Brussels", fr: "Bruxelles", de: "Brüssel" },
  Antwerpen: { en: "Antwerp", fr: "Anvers" },
  Gent: { en: "Ghent", fr: "Gand" },
  Brugge: { en: "Bruges", fr: "Bruges", de: "Brügge" },
  Leuven: { fr: "Louvain", de: "Löwen" },
  Kortrijk: { fr: "Courtrai" },
  Oostende: { en: "Ostend", fr: "Ostende", de: "Ostende" },
  Luik: { en: "Liège", fr: "Liège", de: "Lüttich" },
  Namen: { en: "Namur", fr: "Namur", de: "Namur" },
  Bergen: { en: "Mons", fr: "Mons", de: "Mons" },
  Berlijn: { en: "Berlin", fr: "Berlin", de: "Berlin" },
  Hamburg: { fr: "Hambourg" },
  München: { en: "Munich", fr: "Munich" },
  Keulen: { en: "Cologne", fr: "Cologne", de: "Köln" },
  Frankfurt: { fr: "Francfort" },
  Bremen: { fr: "Brême" },
  Dresden: { fr: "Dresde" },
  Hannover: { en: "Hanover", fr: "Hanovre" },
  Neurenberg: { en: "Nuremberg", fr: "Nuremberg", de: "Nürnberg" },
  Freiburg: { fr: "Fribourg-en-Brisgau" },
  Londen: { en: "London", fr: "Londres", de: "London" },
  Edinburgh: { fr: "Édimbourg" },
  // Weather stations, next to events.
  Ukkel: { en: "Uccle", fr: "Uccle", de: "Uccle" },
  Zeebrugge: { fr: "Zeebruges" },
};

/** What a language calls a place; the Dutch name when it has no other. */
export function localName(name: string, lang: Lang): string {
  return LOCAL_NAMES[name]?.[lang] ?? name;
}

const COUNTRY_OF: ReadonlyMap<string, Country> = new Map(
  (["nl", "be", "de", "gb"] as const).flatMap((country) =>
    LOCATIONS[country].map((l) => [l.slug, country] as const),
  ),
);

/** The country of a city with a page of its own. */
export function countryOfPlace(slug: string): Country | undefined {
  return COUNTRY_OF.get(slug);
}

const BY_SLUG: ReadonlyMap<string, Location> = new Map(
  KNOWN_LOCATIONS.map((l) => [l.slug, l]),
);

export function findLocationBySlug(slug: string): Location | null {
  return BY_SLUG.get(slug.toLowerCase()) ?? null;
}
