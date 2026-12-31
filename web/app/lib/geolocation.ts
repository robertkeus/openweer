/**
 * Browser geolocation, the area OpenWeer covers, and Dutch error messages.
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

export class GeolocationError extends Error {}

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
    throw new GeolocationError("Je browser ondersteunt geen locatiebepaling.");
  }
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: roundCoord(pos.coords.latitude),
          lon: roundCoord(pos.coords.longitude),
        }),
      (err) => reject(translate(err)),
      options,
    );
  });
}

function translate(err: GeolocationPositionError): GeolocationError {
  switch (err.code) {
    case err.PERMISSION_DENIED:
      return new GeolocationError(
        "Geen toestemming gekregen voor je locatie. Kies hieronder “Niet nu” en zoek je plaats via de balk bovenaan.",
      );
    case err.POSITION_UNAVAILABLE:
      // macOS-Chrome in particular returns this whenever Location Services
      // is off for the browser, or CoreLocation can't get a WiFi fix.
      // "Probeer later opnieuw" is a dead end — point the user at the
      // search bar so they can pick a place by name instead.
      return new GeolocationError(
        "Je browser kon je locatie niet bepalen. Kies “Niet nu” en zoek je plaats via de balk bovenaan.",
      );
    case err.TIMEOUT:
      return new GeolocationError(
        "Het bepalen van je locatie duurde te lang. Probeer het opnieuw, of zoek je plaats via de balk bovenaan.",
      );
    default:
      return new GeolocationError(
        "Er ging iets mis bij het ophalen van je locatie. Zoek je plaats via de balk bovenaan.",
      );
  }
}
