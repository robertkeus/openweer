/** Finding a place: the known cities at once, OpenStreetMap after a pause. */

import { useEffect, useMemo, useState } from "react";
import { COVERAGE } from "./geolocation";
import { KNOWN_LOCATIONS } from "./locations";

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
/** Places at home need no country. */
const ABROAD: Record<string, string> = { be: "België", de: "Duitsland" };
const DEBOUNCE_MS = 280;
const MAX_RESULTS = 8;
const SAME_PLACE_DEGREES = 0.1; // about 10 km

/** OpenStreetMap lists a town, its district and its municipality apart. */
function isSamePlace(a: PlaceSuggestion, b: PlaceSuggestion): boolean {
  return (
    a.name.toLowerCase() === b.name.toLowerCase() &&
    Math.abs(a.lat - b.lat) < SAME_PLACE_DEGREES &&
    Math.abs(a.lon - b.lon) < SAME_PLACE_DEGREES
  );
}

async function searchNominatim(
  q: string,
  signal: AbortSignal,
): Promise<PlaceSuggestion[]> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.search = new URLSearchParams({
    q,
    countrycodes: "nl,be,de",
    limit: "6",
    format: "jsonv2",
    addressdetails: "1",
    viewbox: VIEWBOX,
    bounded: "1",
  }).toString();
  const res = await fetch(url, {
    signal,
    headers: { "Accept-Language": "nl,en" },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as NominatimResult[];
  return data.map((r) => {
    const a = r.address ?? {};
    const country = ABROAD[a.country_code ?? ""];
    return {
      key: `osm-${r.osm_id ?? r.place_id ?? `${r.lat}-${r.lon}`}`,
      name:
        a.city ??
        a.town ??
        a.village ??
        a.municipality ??
        r.name ??
        r.display_name?.split(",")[0] ??
        "Onbekend",
      detail: country
        ? [a.state, country].filter(Boolean).join(", ")
        : (a.state ?? a.county),
      lat: parseFloat(r.lat),
      lon: parseFloat(r.lon),
    };
  });
}

export function usePlaceSuggestions(query: string): {
  suggestions: PlaceSuggestion[];
  searching: boolean;
} {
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
      searchNominatim(q, ctrl.signal)
        .catch(() => [])
        .then((results) => {
          if (!ctrl.signal.aborted) setRemote({ q, results });
        });
    }, DEBOUNCE_MS);
    return () => {
      ctrl.abort();
      window.clearTimeout(timer);
    };
  }, [q]);

  const suggestions = useMemo(() => {
    const needle = q.toLowerCase();
    const known = KNOWN_LOCATIONS.filter((l) =>
      l.name.toLowerCase().includes(needle),
    ).map((l) => ({
      key: l.slug,
      name: l.name,
      lat: l.lat,
      lon: l.lon,
    }));
    return [...known, ...(remote.q === q ? remote.results : [])]
      .filter((s, i, all) => !all.slice(0, i).some((t) => isSamePlace(s, t)))
      .slice(0, MAX_RESULTS);
  }, [q, remote]);

  return { suggestions, searching: q.length >= 2 && remote.q !== q };
}
