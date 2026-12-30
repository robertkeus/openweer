/**
 * Pure helpers for days and hours: dates, conditions and the figures that
 * summarise a day.
 */

import type { ConditionKind, DailyForecast, HourlySlot } from "~/lib/api";

const AMS_TZ = "Europe/Amsterdam";

/** Slots whose `time` falls on the given `yyyy-MM-dd` date in Europe/Amsterdam. */
export function slotsForDate(
  slots: readonly HourlySlot[],
  isoDate: string,
): HourlySlot[] {
  const target = isoDate;
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: AMS_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return slots.filter((s) => {
    const d = new Date(s.time);
    if (Number.isNaN(d.getTime())) return false;
    return formatter.format(d) === target;
  });
}

/** "yyyy-MM-dd" for today in Europe/Amsterdam. */
export function todayIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: AMS_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** "yyyy-MM-dd" for tomorrow in Europe/Amsterdam. */
export function tomorrowIso(): string {
  const t = new Date(Date.now() + 86_400_000);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: AMS_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(t);
}

/** "Vandaag", "Morgen", or "Zaterdag 17 mei". */
export function navigationTitleFor(day: DailyForecast): string {
  if (day.date === todayIso()) return "Vandaag";
  if (day.date === tomorrowIso()) return "Morgen";
  return formatLongDate(day.date);
}

export function formatLongDate(
  isoDate: string,
  month: "long" | "short" = "long",
): string {
  const d = parseIsoDate(isoDate);
  if (!d) return isoDate;
  return new Intl.DateTimeFormat("nl-NL", {
    timeZone: AMS_TZ,
    weekday: "long",
    day: "numeric",
    month,
  })
    .format(d)
    .replace(/^./, (c) => c.toUpperCase());
}

/** Parses a "yyyy-MM-dd" string as Europe/Amsterdam midnight, returns Date. */
function parseIsoDate(isoDate: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!m) return null;
  // Construct using UTC midnight; for display via Intl.DateTimeFormat in
  // Europe/Amsterdam this lands on the right calendar day.
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12));
}

export function fmtTemp(c: number | null | undefined): string {
  if (c === null || c === undefined) return "—";
  return `${c.toFixed(0).replace("-", "−")}°`;
}

export function wmoToCondition(code: number | null | undefined): ConditionKind {
  if (code === null || code === undefined) return "unknown";
  if (code === 0) return "clear";
  if (code <= 3) return "partly-cloudy";
  if (code === 45 || code === 48) return "fog";
  if (code >= 51 && code <= 57) return "drizzle";
  if (code >= 61 && code <= 67) return "rain";
  if (code >= 71 && code <= 77) return "snow";
  if (code >= 80 && code <= 82) return "rain";
  if (code === 85 || code === 86) return "snow";
  if (code >= 95) return "thunder";
  return "cloudy";
}

export function conditionLabelNl(kind: ConditionKind): string {
  return {
    clear: "Helder",
    "partly-cloudy": "Half bewolkt",
    cloudy: "Bewolkt",
    fog: "Mist",
    drizzle: "Motregen",
    rain: "Regen",
    thunder: "Onweer",
    snow: "Sneeuw",
    unknown: "—",
  }[kind];
}

const COMPASS = ["N", "NO", "O", "ZO", "Z", "ZW", "W", "NW"];

export function compassFor(deg: number | null | undefined): string | null {
  if (deg === null || deg === undefined) return null;
  const normalised = ((deg % 360) + 360) % 360;
  const idx = Math.floor((normalised + 22.5) / 45) % 8;
  return COMPASS[idx] ?? null;
}

/** "HH" (24h) in Europe/Amsterdam. */
export function hourOfSlot(slot: HourlySlot): number {
  const d = new Date(slot.time);
  if (Number.isNaN(d.getTime())) return -1;
  const fmt = new Intl.DateTimeFormat("nl-NL", {
    timeZone: AMS_TZ,
    hour: "2-digit",
    hour12: false,
  });
  return Number.parseInt(fmt.format(d), 10);
}

export function formatHourLabel(slot: HourlySlot): string {
  return new Intl.DateTimeFormat("nl-NL", {
    timeZone: AMS_TZ,
    hour: "2-digit",
    hour12: false,
  }).format(new Date(slot.time));
}

export function formatHHmmFromIso(
  iso: string | null | undefined,
): string | null {
  if (!iso) return null;
  // Open-Meteo emits sunrise/sunset as "yyyy-MM-ddTHH:mm" with no tz; just slice.
  const t = iso.indexOf("T");
  if (t < 0) return null;
  return iso.slice(t + 1, t + 6);
}

export function parseHourFromIso(
  iso: string | null | undefined,
): number | null {
  const hhmm = formatHHmmFromIso(iso);
  if (!hhmm) return null;
  const h = Number.parseInt(hhmm.slice(0, 2), 10);
  return Number.isFinite(h) ? h : null;
}

/** "Donderdag" for the strip; today and tomorrow by name. */
export function dayName(day: DailyForecast): string {
  if (day.date === todayIso()) return "Vandaag";
  if (day.date === tomorrowIso()) return "Morgen";
  return formatLongDate(day.date).split(" ")[0];
}

/** "22 juli", with the weekday where the name does not already say it. */
export function dayDate(
  day: DailyForecast,
  month: "long" | "short" = "long",
): string {
  const [weekday, ...date] = formatLongDate(day.date, month).split(" ");
  const named = day.date === todayIso() || day.date === tomorrowIso();
  return `${named ? `${weekday.slice(0, 2).toLowerCase()} ` : ""}${date.join(" ")}`;
}

/** "1,7 mm verwacht" or "Geen regen verwacht", from the hours when we have them. */
export function rainSummary(
  day: DailyForecast,
  slots: readonly HourlySlot[],
): string {
  const total = slots.length
    ? slots.reduce((sum, s) => sum + (s.precipitation_mm ?? 0), 0)
    : day.precipitation_sum_mm;
  if (total === null) return "Neerslag onbekend";
  return total >= 0.1
    ? `${total.toFixed(1).replace(".", ",")} mm verwacht`
    : "Geen regen verwacht";
}

export interface DayFact {
  name: string;
  value: string;
  note: string;
}

/** Wind, humidity, UV and sun: the four figures under a day. */
export function dayFacts(
  day: DailyForecast,
  slots: readonly HourlySlot[],
): DayFact[] {
  const wind = maxOf(slots.map((s) => s.wind_speed_kph)) ?? day.wind_max_kph;
  const gust = maxOf(slots.map((s) => s.wind_gusts_kph));
  const compass = compassFor(
    circularMean(slots.map((s) => s.wind_direction_deg)) ??
      day.wind_direction_deg,
  );
  const humidity = present(slots.map((s) => s.relative_humidity_pct));
  const uv = maxOf(slots.map((s) => s.uv_index));
  const sunset = formatHHmmFromIso(day.sunset);
  return [
    {
      name: "Wind",
      value: wind === null ? "—" : `${Math.round(wind)} km/u`,
      note: [compass, gust ? `stoten ${Math.round(gust)}` : null]
        .filter(Boolean)
        .join(", "),
    },
    {
      name: "Vochtigheid",
      value: humidity.length
        ? `${Math.round(humidity.reduce((a, b) => a + b, 0) / humidity.length)}%`
        : "—",
      note: humidity.length
        ? `${Math.min(...humidity)}% tot ${Math.max(...humidity)}%`
        : "",
    },
    {
      name: "UV-index",
      value: uv === null ? "—" : `${Math.round(uv)}`,
      note: uvWord(uv),
    },
    {
      name: "Zon",
      value: formatHHmmFromIso(day.sunrise) ?? "—",
      note: sunset ? `Onder ${sunset}` : "",
    },
  ];
}

function uvWord(uv: number | null): string {
  if (uv === null) return "";
  if (uv < 3) return "Laag";
  if (uv < 6) return "Matig";
  if (uv < 8) return "Hoog";
  return uv < 11 ? "Zeer hoog" : "Extreem";
}

function present(values: readonly (number | null)[]): number[] {
  return values.filter((v): v is number => v !== null);
}

function maxOf(values: readonly (number | null)[]): number | null {
  const clean = present(values);
  return clean.length ? Math.max(...clean) : null;
}

/** Mean of compass bearings, so 350 and 10 average to north. */
function circularMean(values: readonly (number | null)[]): number | null {
  const clean = present(values);
  if (!clean.length) return null;
  const rad = clean.map((deg) => (deg * Math.PI) / 180);
  const mean = Math.atan2(
    rad.reduce((a, r) => a + Math.sin(r), 0),
    rad.reduce((a, r) => a + Math.cos(r), 0),
  );
  return (Math.round((mean * 180) / Math.PI) + 360) % 360;
}
