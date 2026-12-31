import { expect, it } from "vitest";
import { answerNow } from "./answer";
import type { HourlySlot, RainSample } from "./api";
import { hourOfSlot, slotsForDate } from "./day";
import { timeZoneOf } from "./time-zone";

const LONDON = { lat: 51.51, lon: -0.13 };

it("follows the clock of the place", () => {
  expect(timeZoneOf(LONDON)).toBe("Europe/London");
  expect(timeZoneOf({ lat: 51.09, lon: 2.59 })).toBe("Europe/Amsterdam");
  expect(timeZoneOf(null)).toBe("Europe/Amsterdam");
});

it("answers in British time", () => {
  const samples: RainSample[] = [0, 60, 120].map((minutes) => ({
    minutes_ahead: minutes,
    mm_per_h: 0,
    valid_at: new Date(Date.UTC(2026, 11, 31, 12, minutes)).toISOString(),
  }));
  expect(answerNow(samples, "en", timeZoneOf(LONDON))?.detail).toContain(
    "14:00",
  );
  expect(answerNow(samples, "en")?.detail).toContain("15:00");
});

it("starts a day at British midnight", () => {
  const slot = { time: "2026-12-31T23:00:00Z" } as HourlySlot;
  expect(hourOfSlot(slot, "Europe/London")).toBe(23);
  expect(slotsForDate([slot], "2026-12-31", "Europe/London")).toHaveLength(1);
  expect(slotsForDate([slot], "2026-12-31")).toHaveLength(0);
});
