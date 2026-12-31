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

interface Area {
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
}

/** The Netherlands, Belgium and Germany. The same boxes as in tiler/radar_choice.py. */
const CONTINENT: Area = {
  minLat: 47.2,
  maxLat: 55.1,
  minLon: 2.4,
  maxLon: 15.1,
};

/** The United Kingdom. It ends where the other area begins. */
export const UK: Area = {
  minLat: 49.8,
  maxLat: 60.9,
  minLon: -8.7,
  maxLon: 2.4,
};

/** Both areas and what lies between them; see `isCovered` for a single place. */
export const COVERAGE: Area = {
  minLat: CONTINENT.minLat,
  maxLat: UK.maxLat,
  minLon: UK.minLon,
  maxLon: CONTINENT.maxLon,
};

/** KNMI's weather model, which draws the map past the radar's two hours on the continent. */
export const MODEL_AREA: Area = {
  minLat: 49,
  maxLat: 56,
  minLon: 0,
  maxLon: 11.3,
};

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

const contains = (area: Area, c: Coords) =>
  c.lat >= area.minLat &&
  c.lat <= area.maxLat &&
  c.lon >= area.minLon &&
  c.lon <= area.maxLon;

export function isInUk(c: Coords): boolean {
  return contains(UK, c) && c.lon < UK.maxLon;
}

/** Whether the radar covers this place. */
export function isCovered(c: Coords): boolean {
  return contains(CONTINENT, c) || contains(UK, c);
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
