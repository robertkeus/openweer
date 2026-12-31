import { useCallback, useState, useTransition } from "react";
import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import type { Lang } from "~/i18n/languages";
import { placeTexts } from "~/i18n/texts/place";
import {
  GeolocationError,
  getCurrentPosition,
  isCovered,
  type Coords,
} from "./geolocation";
import { nominatimHeaders } from "./place-search";
import { setStoredLocation } from "./location-store";

export interface ResolvedLocation extends Coords {
  name: string;
}

interface UseGeolocationResult {
  resolving: boolean;
  error: string | null;
  resolve: () => Promise<ResolvedLocation | null>;
  clearError: () => void;
}

interface NominatimReverseResult {
  address?: {
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    county?: string;
    suburb?: string;
    neighbourhood?: string;
  };
  name?: string;
}

/**
 * Reverse-geocode lat/lon to a place name in one language via Nominatim. Returns null
 * on any failure — callers should fall back to a generic label.
 */
export async function reverseGeocode(
  lat: number,
  lon: number,
  lang: Lang,
  signal?: AbortSignal,
): Promise<string | null> {
  try {
    const url = new URL("https://nominatim.openstreetmap.org/reverse");
    url.searchParams.set("lat", lat.toString());
    url.searchParams.set("lon", lon.toString());
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("zoom", "12");
    url.searchParams.set("addressdetails", "1");
    const res = await fetch(url, {
      signal,
      headers: nominatimHeaders(lang),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as NominatimReverseResult;
    const a = data.address ?? {};
    return (
      a.city ??
      a.town ??
      a.village ??
      a.municipality ??
      a.suburb ??
      a.neighbourhood ??
      a.county ??
      data.name ??
      null
    );
  } catch {
    return null;
  }
}

/** Wraps the browser geolocation flow with the coverage check and readable errors. */
export function useGeolocation(
  onResolved: (loc: ResolvedLocation) => void,
): UseGeolocationResult {
  const lang = useLanguage();
  const t = useTexts(placeTexts);
  const [resolving, setResolving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const resolve = useCallback(async () => {
    setError(null);
    setResolving(true);
    try {
      const pos = await getCurrentPosition();
      if (!isCovered(pos)) {
        setError(t.outside);
        return null;
      }
      // Reverse-geocode so the search bar shows the city (e.g. "Groningen")
      // instead of the generic "Jouw locatie" placeholder.
      const placeName = await reverseGeocode(pos.lat, pos.lon, lang);
      const resolved: ResolvedLocation = {
        name: placeName ?? t.yourLocation,
        lat: pos.lat,
        lon: pos.lon,
      };
      setStoredLocation(resolved);
      startTransition(() => onResolved(resolved));
      return resolved;
    } catch (e) {
      setError(t.problem[e instanceof GeolocationError ? e.problem : "failed"]);
      return null;
    } finally {
      setResolving(false);
    }
  }, [onResolved, lang, t]);

  return {
    resolving,
    error,
    resolve,
    clearError: () => setError(null),
  };
}
