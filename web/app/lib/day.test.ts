import { describe, expect, it } from "vitest";
import type { HourlySlot } from "~/lib/api";
import {
  compassFor,
  conditionLabel,
  fmtTemp,
  formatHHmmFromIso,
  hourOfSlot,
  parseHourFromIso,
  slotsForDate,
  translateCompass,
  wmoToCondition,
  dayFacts,
  rainSummary,
} from "./day";

const slot = (iso: string): HourlySlot => ({
  time: iso,
  weather_code: 1,
  temperature_c: 15,
  apparent_temperature_c: 14,
  precipitation_mm: 0,
  precipitation_probability_pct: 10,
  wind_speed_kph: 10,
  wind_direction_deg: 220,
  wind_gusts_kph: 14,
  relative_humidity_pct: 70,
  cloud_cover_pct: 40,
  uv_index: 2,
  is_day: true,
  source: "knmi-harmonie",
});

describe("slotsForDate", () => {
  it("filters slots whose Amsterdam-local date matches", () => {
    // 2026-05-17 00:00 +02:00 == 2026-05-16 22:00 UTC
    const a = slot("2026-05-16T22:00:00Z");
    const b = slot("2026-05-17T10:00:00Z");
    const c = slot("2026-05-18T01:00:00Z");
    const out = slotsForDate([a, b, c], "2026-05-17");
    expect(out.map((s) => s.time)).toEqual([a.time, b.time]);
  });
});

describe("hourOfSlot", () => {
  it("returns the Europe/Amsterdam hour", () => {
    // 10:00 UTC during DST → 12:00 in Amsterdam
    expect(hourOfSlot(slot("2026-05-17T10:00:00Z"))).toBe(12);
  });
});

describe("compassFor", () => {
  it("maps cardinals", () => {
    expect(compassFor(0, "nl")).toBe("N");
    expect(compassFor(90, "nl")).toBe("O");
    expect(compassFor(180, "nl")).toBe("Z");
    expect(compassFor(270, "nl")).toBe("W");
  });
  it.each([
    ["en", "NE", "SW"],
    ["fr", "NE", "SO"],
    ["de", "NO", "SW"],
  ] as const)(
    "writes the wind the way %s does",
    (lang, northEast, southWest) => {
      expect(compassFor(45, lang)).toBe(northEast);
      expect(compassFor(225, lang)).toBe(southWest);
      expect(translateCompass("NO", lang)).toBe(northEast);
      expect(translateCompass("ZW", lang)).toBe(southWest);
    },
  );
  it("returns null for nullish input", () => {
    expect(compassFor(null, "nl")).toBeNull();
    expect(compassFor(undefined, "nl")).toBeNull();
  });
});

describe("formatHHmmFromIso / parseHourFromIso", () => {
  it("slices HH:mm from a yyyy-MM-ddTHH:mm string", () => {
    expect(formatHHmmFromIso("2026-05-17T05:41")).toBe("05:41");
    expect(parseHourFromIso("2026-05-17T05:41")).toBe(5);
  });
  it("returns null for nullish input", () => {
    expect(formatHHmmFromIso(null)).toBeNull();
    expect(parseHourFromIso(undefined)).toBeNull();
  });
});

describe("conditionLabel / wmoToCondition / fmtTemp", () => {
  it("maps WMO codes to condition kinds", () => {
    expect(wmoToCondition(0)).toBe("clear");
    expect(wmoToCondition(2)).toBe("partly-cloudy");
    expect(wmoToCondition(45)).toBe("fog");
    expect(wmoToCondition(63)).toBe("rain");
    expect(wmoToCondition(95)).toBe("thunder");
    expect(wmoToCondition(null)).toBe("unknown");
  });

  it("renders Dutch labels", () => {
    expect(conditionLabel("rain", "nl")).toBe("Regen");
    expect(conditionLabel("unknown", "nl")).toBe("—");
  });

  it("formats temperature with negative sign and °", () => {
    expect(fmtTemp(0)).toBe("0°");
    expect(fmtTemp(-3)).toBe("−3°");
    expect(fmtTemp(-0.3)).toBe("0°");
    expect(fmtTemp(null)).toBe("—");
  });
});

describe("dayFacts and rainSummary", () => {
  const day = {
    date: "2027-07-20",
    weather_code: 61,
    temperature_max_c: 21,
    temperature_min_c: 14,
    precipitation_sum_mm: 1.7,
    precipitation_probability_pct: 90,
    wind_max_kph: 24,
    wind_direction_deg: 225,
    sunrise: "2027-07-20T05:43",
    sunset: "2027-07-20T21:51",
  };

  it("falls back to the daily figures without hours", () => {
    const [wind, humidity, uv, sun] = dayFacts(day, [], "nl");
    expect(wind).toEqual({ name: "Wind", value: "24 km/u", note: "ZW" });
    expect([humidity.value, uv.value]).toEqual(["—", "—"]);
    expect(sun).toEqual({ name: "Zon", value: "05:43", note: "Onder 21:51" });
    expect(rainSummary(day, [], "nl")).toBe("1,7 mm verwacht");
  });

  it("averages compass bearings across north", () => {
    const slot = (deg: number) => ({ ...HOUR, wind_direction_deg: deg });
    expect(dayFacts(day, [slot(350), slot(10)], "nl")[0].note).toBe(
      "N, stoten 40",
    );
  });
});

const HOUR = {
  time: "2027-07-20T12:00:00Z",
  weather_code: 0,
  temperature_c: 20,
  apparent_temperature_c: 20,
  precipitation_mm: 0,
  precipitation_probability_pct: 0,
  wind_speed_kph: 20,
  wind_direction_deg: 0,
  wind_gusts_kph: 40,
  relative_humidity_pct: 60,
  cloud_cover_pct: 0,
  uv_index: 5,
  is_day: true,
};
