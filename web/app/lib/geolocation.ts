/**
 * Browser geolocation and the area OpenWeer covers.
 *
 * `getCurrentPosition` resolves with `{ lat, lon }` rounded to 4 decimals
 * (~10 m precision — enough for the 1 km radar grid, plus a privacy nudge).
 */

export interface Coords {
  lat: number;
  lon: number;
}

/** The Netherlands, Belgium and Germany. The same box as the radar tiles (tiler/pipeline.py). */
export const COVERAGE = {
  minLat: 47.2,
  maxLat: 55.1,
  minLon: 2.4,
  maxLon: 15.1,
} as const;

/** KNMI's weather model, which draws the map past the radar's two hours. */
export const MODEL_AREA = {
  minLat: 49,
  maxLat: 56,
  minLon: 0,
  maxLon: 11.3,
} as const;

/** Why there is no location; the texts are in i18n/texts/place.ts. */
export type GeolocationProblem =
  | "unsupported"
  | "denied"
  | "unavailable"
  | "timeout"
  | "failed";

export class GeolocationError extends Error {
  readonly problem: GeolocationProblem;

  constructor(problem: GeolocationProblem) {
    super(problem);
    this.problem = problem;
  }
}

/** Whether the radar covers this place. */
export function isCovered(c: Coords): boolean {
  return (
    c.lat >= COVERAGE.minLat &&
    c.lat <= COVERAGE.maxLat &&
    c.lon >= COVERAGE.minLon &&
    c.lon <= COVERAGE.maxLon
  );
}

export function roundCoord(value: number, decimals = 4): number {
  const k = 10 ** decimals;
  return Math.round(value * k) / k;
}

export async function getCurrentPosition(
  options: PositionOptions = { timeout: 15000, maximumAge: 60_000 },
): Promise<Coords> {
  if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
    throw new GeolocationError("unsupported");
  }
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: roundCoord(pos.coords.latitude),
          lon: roundCoord(pos.coords.longitude),
        }),
      (err) => reject(new GeolocationError(problemOf(err))),
      options,
    );
  });
}

function problemOf(err: GeolocationPositionError): GeolocationProblem {
  switch (err.code) {
    case err.PERMISSION_DENIED:
      return "denied";
    case err.POSITION_UNAVAILABLE:
      // macOS-Chrome in particular returns this whenever Location Services
      // is off for the browser, or CoreLocation can't get a WiFi fix. Trying
      // again won't help, so the text points at the search bar instead.
      return "unavailable";
    case err.TIMEOUT:
      return "timeout";
    default:
      return "failed";
  }
}
