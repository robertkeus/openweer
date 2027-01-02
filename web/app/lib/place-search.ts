/** Finding a place: the known cities at once, OpenStreetMap after a pause. */

import { useEffect, useMemo, useState } from "react";
import type { Lang } from "~/i18n/languages";
import { useLanguage } from "~/i18n/LanguageContext";
import { useCountry } from "~/i18n/SiteContext";
import { placeTexts } from "~/i18n/texts/place";
import { COVERAGE, isCovered } from "./geolocation";
import {
  type Country,
  countryOfPlace,
  KNOWN_LOCATIONS,
  localName,
} from "./locations";

export interface PlaceSuggestion {
  key: string;
  name: string;
  detail?: string;
  lat: number;
  lon: number;
}

interface NominatimResult {
  display_name?: string;
  lat: string;
  lon: string;
  name?: string;
  osm_id?: number;
  place_id?: number;
  address?: Partial<
    Record<
      | "state"
      | "county"
      | "city"
      | "town"
      | "village"
      | "municipality"
      | "country_code",
      string
    >
  >;
}

const { minLon, maxLat, maxLon, minLat } = COVERAGE;
const VIEWBOX = [minLon, maxLat, maxLon, minLat].join(); // left,top,right,bottom
const DEBOUNCE_MS = 280;
const MAX_RESULTS = 8;
const SAME_PLACE_DEGREES = 0.1; // about 10 km

/** OpenStreetMap in the language of the page, English where that is missing. */
export function nominatimHeaders(lang: Lang): HeadersInit {
  return { "Accept-Language": lang === "en" ? "en" : `${lang},en` };
}

/** OpenStreetMap lists a town, its district and its municipality apart. */
function isSamePlace(a: PlaceSuggestion, b: PlaceSuggestion): boolean {
  return (
    a.name.toLowerCase() === b.name.toLowerCase() &&
    Math.abs(a.lat - b.lat) < SAME_PLACE_DEGREES &&
    Math.abs(a.lon - b.lon) < SAME_PLACE_DEGREES
  );
}

/** The name of a country, unless the reader is at home there. */
function abroad(
  code: string | undefined,
  home: Country,
  lang: Lang,
): string | undefined {
  const names: Record<string, string> = placeTexts[lang].country;
  return code && code !== home ? names[code] : undefined;
}

async function searchNominatim(
  q: string,
  lang: Lang,
  home: Country,
  signal?: AbortSignal,
): Promise<PlaceSuggestion[]> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.search = new URLSearchParams({
    q,
    countrycodes: "nl,be,de,gb",
    limit: "6",
    format: "jsonv2",
    addressdetails: "1",
    viewbox: VIEWBOX,
    bounded: "1",
  }).toString();
  const res = await fetch(url, {
    signal,
    headers: nominatimHeaders(lang),
  });
  if (!res.ok) return [];
  const data = (await res.json()) as NominatimResult[];
  const t = placeTexts[lang];
  const places = data.map((r) => {
    const a = r.address ?? {};
    const country = abroad(a.country_code, home, lang);
    return {
      key: `osm-${r.osm_id ?? r.place_id ?? `${r.lat}-${r.lon}`}`,
      name:
        a.city ??
        a.town ??
        a.village ??
        a.municipality ??
        r.name ??
        r.display_name?.split(",")[0] ??
        t.unknown,
      detail: country
        ? [a.state, country].filter(Boolean).join(", ")
        : (a.state ?? a.county),
      lat: parseFloat(r.lat),
      lon: parseFloat(r.lon),
    };
  });
  // The search box also holds what lies between both areas.
  return places.filter(isCovered);
}

/** The known cities with this name, then what OpenStreetMap found. */
function suggestionsFor(
  q: string,
  remote: readonly PlaceSuggestion[],
  lang: Lang,
  home: Country,
): PlaceSuggestion[] {
  const needle = q.toLowerCase();
  const known = KNOWN_LOCATIONS.filter((l) =>
    [l.name, localName(l.name, lang)].some((name) =>
      name.toLowerCase().includes(needle),
    ),
  ).map((l) => ({
    key: l.slug,
    name: localName(l.name, lang),
    detail: abroad(countryOfPlace(l.slug), home, lang),
    lat: l.lat,
    lon: l.lon,
  }));
  return [...known, ...remote]
    .filter((s, i, all) => !all.slice(0, i).some((t) => isSamePlace(s, t)))
    .slice(0, MAX_RESULTS);
}

/** One search, without the pause for someone who is still typing. */
export async function searchPlaces(
  q: string,
  lang: Lang,
  home: Country,
  signal?: AbortSignal,
): Promise<PlaceSuggestion[]> {
  const remote = await searchNominatim(q, lang, home, signal);
  return suggestionsFor(q, remote, lang, home);
}

export function usePlaceSuggestions(query: string): {
  suggestions: PlaceSuggestion[];
  searching: boolean;
} {
  const lang = useLanguage();
  const home = useCountry();
  const q = query.trim();
  const [remote, setRemote] = useState<{
    q: string;
    results: PlaceSuggestion[];
  }>({
    q: "",
    results: [],
  });

  useEffect(() => {
    if (q.length < 2) return;
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => {
      searchNominatim(q, lang, home, ctrl.signal)
        .catch(() => [])
        .then((results) => {
          if (!ctrl.signal.aborted) setRemote({ q, results });
        });
    }, DEBOUNCE_MS);
    return () => {
      ctrl.abort();
      window.clearTimeout(timer);
    };
  }, [q, lang, home]);

  const suggestions = useMemo(
    () => suggestionsFor(q, remote.q === q ? remote.results : [], lang, home),
    [q, remote, lang, home],
  );

  return { suggestions, searching: q.length >= 2 && remote.q !== q };
}
