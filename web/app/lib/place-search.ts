/** Finding a place: the known cities at once, OpenStreetMap after a pause. */

import { useEffect, useMemo, useState } from "react";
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
      "state" | "county" | "city" | "town" | "village" | "municipality",
      string
    >
  >;
}

const NL_VIEWBOX = "3.0,53.7,7.4,50.6"; // left,top,right,bottom
const DEBOUNCE_MS = 280;
const MAX_RESULTS = 8;

async function searchNominatim(
  q: string,
  signal: AbortSignal,
): Promise<PlaceSuggestion[]> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.search = new URLSearchParams({
    q,
    countrycodes: "nl",
    limit: "6",
    format: "jsonv2",
    addressdetails: "1",
    viewbox: NL_VIEWBOX,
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
      detail: a.state ?? a.county,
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
    const seen = new Set<string>();
    return [...known, ...(remote.q === q ? remote.results : [])]
      .filter((s) => {
        const id = `${s.name.toLowerCase()}|${s.lat.toFixed(1)}|${s.lon.toFixed(1)}`;
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
      })
      .slice(0, MAX_RESULTS);
  }, [q, remote]);

  return { suggestions, searching: q.length >= 2 && remote.q !== q };
}
