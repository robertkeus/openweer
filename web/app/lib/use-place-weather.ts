/**
 * Everything the page shows about one place: rain, current weather, days and
 * hours. Each part loads and fails on its own, so one outage never blanks the
 * rest. Rain refreshes with the radar, every five minutes.
 */

import { useCallback, useEffect, useState } from "react";
import {
  api,
  type ForecastResponse,
  type HourlyForecastResponse,
  type RainResponse,
  type WeatherResponse,
} from "./api";

/** undefined: loading. null: unavailable. */
type Loadable<T> = T | null | undefined;

export interface PlaceWeather {
  rain: Loadable<RainResponse>;
  weather: Loadable<WeatherResponse>;
  forecast: Loadable<ForecastResponse>;
  hourly: Loadable<HourlyForecastResponse>;
}

const LOADING: PlaceWeather = {
  rain: undefined,
  weather: undefined,
  forecast: undefined,
  hourly: undefined,
};
const RAIN_REFRESH_MS = 5 * 60_000;
const OUTAGE_REFRESH_MS = 60_000;

export function usePlaceWeather(
  place: { lat: number; lon: number } | null,
  initial?: Partial<PlaceWeather>,
): PlaceWeather & { retry: () => void } {
  const [data, setData] = useState<PlaceWeather>({ ...LOADING, ...initial });
  const [attempt, setAttempt] = useState(0);
  const lat = place?.lat;
  const lon = place?.lon;

  useEffect(() => {
    if (lat === undefined || lon === undefined) return;
    let cancelled = false;
    // Keep server-rendered data on screen while its replacement loads.
    setData((d) => (attempt === 0 && initial ? d : LOADING));
    const load = <K extends keyof PlaceWeather>(
      key: K,
      request: Promise<PlaceWeather[K]>,
    ) =>
      request
        .catch(() => null)
        .then((value) => {
          if (!cancelled) setData((d) => ({ ...d, [key]: value }));
        });
    void load("rain", api.rain(lat, lon));
    void load("weather", api.weather(lat, lon));
    void load("forecast", api.forecast(lat, lon));
    void load("hourly", api.forecastHourly(lat, lon));
    return () => {
      cancelled = true;
    };
    // `initial` only matters for the first render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lon, attempt]);

  const down = data.rain === null;
  useEffect(() => {
    if (lat === undefined || lon === undefined) return;
    let cancelled = false;
    const id = window.setInterval(
      () => {
        api
          .rain(lat, lon)
          .then((rain) => {
            if (!cancelled) setData((d) => ({ ...d, rain }));
          })
          .catch(() => {
            // Keep the last answer; its own time shows how old it is.
          });
      },
      down ? OUTAGE_REFRESH_MS : RAIN_REFRESH_MS,
    );
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [lat, lon, down]);

  return { ...data, retry: useCallback(() => setAttempt((n) => n + 1), []) };
}
