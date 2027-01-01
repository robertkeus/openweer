/**
 * Typed fetcher for the OpenWeer JSON API.
 *
 * On the server the loader uses INTERNAL_API_URL (the docker-compose service
 * name); in the browser everything goes through Caddy at the same origin.
 */

import { z } from "zod";
import { LANGUAGES } from "~/i18n/languages";

// Zod compiles schemas with `new Function`, which our CSP blocks.
z.config({ jitless: true });

const isServer = typeof window === "undefined";

/**
 * Resolves the SSR-side base URL only when actually needed; `process.env`
 * doesn't exist in the browser bundle, so we never touch it client-side.
 */
function serverBase(): string {
  if (typeof process === "undefined" || !process.env) return "";
  return (
    process.env.OPENWEER_INTERNAL_API_URL ??
    process.env.OPENWEER_API_URL ??
    "http://127.0.0.1:8000"
  );
}

function url(path: string): string {
  if (!path.startsWith("/")) {
    throw new Error(`API path must start with "/": ${path}`);
  }
  return isServer ? `${serverBase()}${path}` : path;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly path: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function fetchJson<T>(path: string, schema: z.ZodType<T>): Promise<T> {
  const res = await fetch(url(path), {
    headers: { accept: "application/json" },
  });
  if (!res.ok) {
    throw new ApiError(res.status, path, `${path} returned ${res.status}`);
  }
  return schema.parse(await res.json());
}

// ---- schemas mirror the FastAPI response models ----

export const FrameSchema = z.object({
  id: z.string(),
  ts: z.string(),
  kind: z.enum(["observed", "nowcast", "hourly"]),
  cadence_minutes: z.number(),
  max_zoom: z.number(),
  /** Part of the map has no forecast at this moment. */
  gap: z.boolean().optional(),
});

export const FramesResponseSchema = z.object({
  frames: z.array(FrameSchema),
  generated_at: z.string(),
});

export type Frame = z.infer<typeof FrameSchema>;
export type FramesResponse = z.infer<typeof FramesResponseSchema>;

export const RainSampleSchema = z.object({
  minutes_ahead: z.number(),
  mm_per_h: z.number(),
  valid_at: z.string(),
});

export const RainResponseSchema = z.object({
  lat: z.number(),
  lon: z.number(),
  analysis_at: z.string(),
  samples: z.array(RainSampleSchema),
});

export type RainSample = z.infer<typeof RainSampleSchema>;
export type RainResponse = z.infer<typeof RainResponseSchema>;

export const PlacesResponseSchema = z.object({
  analysis_at: z.string(),
  places: z.array(
    z.object({
      name: z.string(),
      lat: z.number(),
      lon: z.number(),
      temperature_c: z.number().nullable(),
      samples: z.array(RainSampleSchema),
    }),
  ),
});

export type PlacesResponse = z.infer<typeof PlacesResponseSchema>;

const DatasetFreshnessSchema = z.object({
  dataset: z.string(),
  filename: z.string().nullable(),
  ingested_at: z.string().nullable(),
  stale: z.boolean().optional(),
});

export const HealthResponseSchema = z.object({
  ok: z.boolean(),
  data_fresh: z.boolean().optional(),
  version: z.string(),
  datasets: z.array(DatasetFreshnessSchema),
});

export type HealthResponse = z.infer<typeof HealthResponseSchema>;

const ConditionKindSchema = z.enum([
  "clear",
  "partly-cloudy",
  "cloudy",
  "fog",
  "drizzle",
  "rain",
  "thunder",
  "snow",
  "unknown",
]);

const WeatherStationSchema = z.object({
  name: z.string(),
  id: z.string(),
  lat: z.number(),
  lon: z.number(),
  distance_km: z.number(),
  network: z.enum(["knmi", "dwd", "metoffice"]).optional(),
});

const CurrentWeatherSchema = z.object({
  observed_at: z.string(),
  temperature_c: z.number().nullable(),
  feels_like_c: z.number().nullable(),
  condition: ConditionKindSchema,
  condition_label: z.string(),
  wind_speed_mps: z.number().nullable(),
  wind_speed_bft: z.number().int().nullable(),
  wind_direction_deg: z.number().nullable(),
  wind_direction_compass: z.string().nullable(),
  humidity_pct: z.number().nullable(),
  pressure_hpa: z.number().nullable(),
  rainfall_1h_mm: z.number().nullable(),
  rainfall_24h_mm: z.number().nullable(),
  cloud_cover_octas: z.number().nullable(),
  visibility_m: z.number().nullable(),
});

export const WeatherResponseSchema = z.object({
  station: WeatherStationSchema,
  current: CurrentWeatherSchema,
});

export type ConditionKind = z.infer<typeof ConditionKindSchema>;
export type WeatherStation = z.infer<typeof WeatherStationSchema>;
export type CurrentWeather = z.infer<typeof CurrentWeatherSchema>;
export type WeatherResponse = z.infer<typeof WeatherResponseSchema>;

const DailyForecastSchema = z.object({
  date: z.string(),
  weather_code: z.number().int().nullable(),
  temperature_max_c: z.number().nullable(),
  temperature_min_c: z.number().nullable(),
  precipitation_sum_mm: z.number().nullable(),
  precipitation_probability_pct: z.number().int().nullable(),
  wind_max_kph: z.number().nullable(),
  wind_direction_deg: z.number().int().nullable(),
  sunrise: z.string().nullable(),
  sunset: z.string().nullable(),
  source: z.string().nullable().optional(),
});

export const ForecastResponseSchema = z.object({
  lat: z.number(),
  lon: z.number(),
  source: z.string(),
  days: z.array(DailyForecastSchema),
});

export type DailyForecast = z.infer<typeof DailyForecastSchema>;
export type ForecastResponse = z.infer<typeof ForecastResponseSchema>;

const HourlySlotSchema = z.object({
  time: z.string(),
  weather_code: z.number().int().nullable(),
  temperature_c: z.number().nullable(),
  apparent_temperature_c: z.number().nullable(),
  precipitation_mm: z.number().nullable(),
  precipitation_probability_pct: z.number().int().nullable(),
  wind_speed_kph: z.number().nullable(),
  wind_direction_deg: z.number().int().nullable(),
  wind_gusts_kph: z.number().nullable(),
  relative_humidity_pct: z.number().int().nullable(),
  cloud_cover_pct: z.number().int().nullable(),
  uv_index: z.number().nullable(),
  is_day: z.boolean().nullable(),
  source: z.string().nullable().optional(),
});

export const HourlyForecastResponseSchema = z.object({
  lat: z.number(),
  lon: z.number(),
  source: z.string(),
  timezone: z.string(),
  hours: z.array(HourlySlotSchema),
});

export type HourlySlot = z.infer<typeof HourlySlotSchema>;
export type HourlyForecastResponse = z.infer<
  typeof HourlyForecastResponseSchema
>;

const EventKindSchema = z.enum(["festival", "sport", "cultural", "national"]);

const FaqItemSchema = z.object({
  question: z.string(),
  answer: z.string(),
});

const EventTextSchema = z.object({
  description: z.string(),
  faq: z.array(FaqItemSchema),
});

const EventHistorySchema = z.object({
  station: z.string(),
  source: z.enum(["KNMI", "DWD", "RMI"]).default("KNMI"),
  basis: z.enum(["date", "easter"]),
  avg_max_c: z.number(),
  dry_days_pct: z.number(),
  years: z.array(
    z.object({ year: z.number(), max_c: z.number(), rain_mm: z.number() }),
  ),
});
export const EventSchema = z.object({
  slug: z.string(),
  name: z.string(),
  // The API sent neither of these before 2027; those events are all Dutch.
  name_lang: z.enum(LANGUAGES).default("nl"),
  country: z.enum(["nl", "be", "de", "gb"]).default("nl"),
  kind: EventKindSchema,
  start_date: z.string(),
  end_date: z.string(),
  lat: z.number(),
  lon: z.number(),
  venue_name: z.string().nullable(),
  municipality: z.string().nullable(),
  website: z.string().nullable(),
  description_nl: z.string().nullable(),
  faq: z.array(FaqItemSchema),
  wikidata_id: z.string().nullable(),
  updated_at: z.string(),
  // Only events we looked up ourselves have these. Optional, so the site keeps
  // working next to an API that doesn't send them yet.
  source_url: z.string().nullish(),
  checked_at: z.string().nullish(),
  // The description and questions in the other languages.
  translations: z
    .object({
      nl: EventTextSchema.optional(),
      en: EventTextSchema.optional(),
      fr: EventTextSchema.optional(),
      de: EventTextSchema.optional(),
    })
    .default({}),
  history: EventHistorySchema.nullish(),
});

export const EventsResponseSchema = z.object({
  events: z.array(EventSchema),
});

export type EventKind = z.infer<typeof EventKindSchema>;
export type FaqItem = z.infer<typeof FaqItemSchema>;
export type WeatherEvent = z.infer<typeof EventSchema>;
export type EventCountry = WeatherEvent["country"];
export type EventHistory = z.infer<typeof EventHistorySchema>;
export type EventsResponse = z.infer<typeof EventsResponseSchema>;

// ---- public API ----

export const api = {
  health: () => fetchJson("/api/health", HealthResponseSchema),
  frames: () => fetchJson("/api/frames", FramesResponseSchema),
  rain: (lat: number, lon: number) =>
    fetchJson(
      `/api/rain/${lat.toFixed(4)}/${lon.toFixed(4)}`,
      RainResponseSchema,
    ),
  places: () => fetchJson("/api/rain/places", PlacesResponseSchema),
  weather: (lat: number, lon: number) =>
    fetchJson(
      `/api/weather/${lat.toFixed(4)}/${lon.toFixed(4)}`,
      WeatherResponseSchema,
    ),
  forecast: (lat: number, lon: number) =>
    fetchJson(
      `/api/forecast/${lat.toFixed(4)}/${lon.toFixed(4)}`,
      ForecastResponseSchema,
    ),
  forecastHourly: (lat: number, lon: number) =>
    fetchJson(
      `/api/forecast/${lat.toFixed(4)}/${lon.toFixed(4)}/hourly`,
      HourlyForecastResponseSchema,
    ),
  events: () => fetchJson("/api/events", EventsResponseSchema),
  event: (slug: string) =>
    fetchJson(`/api/events/${encodeURIComponent(slug)}`, EventSchema),
};
