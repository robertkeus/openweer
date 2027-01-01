/**
 * The cities with a page of their own, in the Netherlands and Belgium. The API
 * knows the same list (api/routes/_chat_prompt.py); any other place is found
 * through Nominatim.
 */

import type { Lang } from "~/i18n/languages";

export interface Location {
  slug: string;
  name: string;
  lat: number;
  lon: number;
}

export type Country = "nl" | "be";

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

/** Where the radar looks until someone chooses a place. */
export const DEFAULT_LOCATION: Readonly<Record<Country, Location>> = {
  nl: AMSTERDAM,
  be: BRUSSELS,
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
};

export const KNOWN_LOCATIONS: readonly Location[] = [
  ...LOCATIONS.nl,
  ...LOCATIONS.be,
];

const BELGIAN_PATHS: ReadonlySet<string> = new Set(
  LOCATIONS.be.map((l) => `/locatie/${l.slug}`),
);

/** Whether this is the address of a Belgian city: "/locatie/gent". */
export function isBelgianPlace(path: string): boolean {
  return BELGIAN_PATHS.has(path);
}

/** Cities with a name of their own in another language. */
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
};

/** What a language calls a place; the Dutch name when it has no other. */
export function localName(name: string, lang: Lang): string {
  return LOCAL_NAMES[name]?.[lang] ?? name;
}

const BY_SLUG: ReadonlyMap<string, Location> = new Map(
  KNOWN_LOCATIONS.map((l) => [l.slug, l]),
);

export function findLocationBySlug(slug: string): Location | null {
  return BY_SLUG.get(slug.toLowerCase()) ?? null;
}
