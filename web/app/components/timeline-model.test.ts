import { describe, expect, it } from "vitest";
import type { Frame, RainSample } from "~/lib/api";
import {
  buildColumns,
  buildTicks,
  minutesFrom,
  momentText,
  relativeTime,
  sampleForFrame,
} from "./timeline-model";

const START = Date.UTC(2027, 6, 20, 11, 20); // 13:20 in the Netherlands
const iso = (minutes: number) =>
  new Date(START + minutes * 60_000).toISOString();
const frame = (minutes: number, kind: Frame["kind"] = "nowcast"): Frame => ({
  id: String(minutes),
  ts: iso(minutes),
  kind,
  cadence_minutes: kind === "hourly" ? 60 : 5,
  max_zoom: 10,
});
const sample = (minutes: number, mm: number): RainSample => ({
  minutes_ahead: minutes,
  mm_per_h: mm,
  valid_at: iso(minutes),
});

describe("sampleForFrame", () => {
  it("matches the same moment, within half the frame's cadence", () => {
    const samples = [sample(0, 1), sample(5, 2)];
    expect(sampleForFrame(frame(5), samples)?.mm_per_h).toBe(2);
    expect(sampleForFrame(frame(9), samples)).toBeNull();
    expect(sampleForFrame(frame(30, "hourly"), samples)?.mm_per_h).toBe(2);
  });
});

describe("buildColumns", () => {
  it("keeps missing data apart from measured dry weather", () => {
    const [missing, dry, wet] = buildColumns(
      [frame(0), frame(5), frame(10)],
      [sample(5, 0), sample(10, 6)],
    );
    expect([missing.mm, missing.level]).toEqual([null, 0]);
    expect([dry.mm, dry.level]).toEqual([0, 0]);
    expect(wet.level).toBe(5);
  });
});

describe("buildTicks", () => {
  const times = (hours: number) =>
    Array.from({ length: hours * 12 + 1 }, (_, i) => iso(i * 5));

  it("labels every half hour over three hours", () => {
    expect(buildTicks(times(3)).map((t) => t.label)).toEqual([
      "13:30",
      "14:00",
      "14:30",
      "15:00",
      "15:30",
      "16:00",
    ]);
  });

  it("thins out for longer ranges instead of overlapping", () => {
    const labels = buildTicks(times(24)).map((t) => t.label);
    expect(labels.length).toBeLessThanOrEqual(7);
    expect(labels).toContain("18:00");
  });
});

describe("relativeTime", () => {
  it.each([
    [0, "nu"],
    [40, "over 40 minuten"],
    [-20, "20 minuten geleden"],
    [180, "over 3 uur"],
  ])("%i minutes reads as %s", (m, text) => {
    expect(relativeTime(m, "nl")).toBe(text);
  });
});

describe("the moment on the map", () => {
  it("counts from the now frame, back and ahead", () => {
    expect(minutesFrom(frame(60), frame(100))).toBe(40);
    expect(minutesFrom(frame(60), frame(40))).toBe(-20);
  });

  it("says it as a sentence with the clock", () => {
    expect(momentText(0, iso(60), "nl")).toBe("Nu, 14:20");
    expect(momentText(40, iso(100), "nl")).toBe("Over 40 minuten, 15:00");
    expect(momentText(-20, iso(40), "nl")).toBe("20 minuten geleden, 14:00");
  });
});
