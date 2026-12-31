import { describe, expect, it } from "vitest";
import type { RainSample } from "./api";
import { answerAt, answerNow, shortAnswer } from "./answer";

/** 14:20 Dutch summer time; one value per 5 minutes from now. */
const NOW = Date.UTC(2027, 6, 20, 12, 20);
const at = (minutes: number, mm: number): RainSample => ({
  minutes_ahead: minutes,
  mm_per_h: mm,
  valid_at: new Date(NOW + minutes * 60_000).toISOString(),
});
const series = (wet: Record<number, number>, from = 0): RainSample[] =>
  Array.from({ length: (120 - from) / 5 + 1 }, (_, i) =>
    at(from + i * 5, wet[from + i * 5] ?? 0),
  );

/** The shower from the design: 14:45 to 15:30, hardest at 15:00. */
const SHOWER = {
  25: 0.3,
  30: 1.6,
  35: 4.3,
  40: 5.2,
  45: 3.9,
  50: 2.7,
  55: 1.6,
  60: 0.9,
  65: 0.3,
};

describe("answerNow", () => {
  it("says until when it stays dry, and describes the shower after it", () => {
    expect(answerNow(series(SHOWER), "nl")).toEqual({
      headline: ["Droog tot", "14:45."],
      detail:
        "Daarna een zware bui van drie kwartier, het hardst rond 15:00. Vanaf 15:30 is het weer droog.",
    });
  });

  it("never promises more than the radar's two hours", () => {
    expect(answerNow(series({}), "nl")).toEqual({
      headline: ["Het blijft", "droog."],
      detail: "Zeker tot 16:20 valt er geen regen.",
    });
  });

  it("says when the rain stops", () => {
    const a = answerNow(series({ 0: 2, 5: 3, 10: 1 }), "nl");
    expect(a?.headline).toEqual(["Regen tot", "14:35."]);
    expect(a?.detail).toBe(
      "Het hardst rond 14:25, met 3,0 mm per uur. Daarna is het droog, zeker tot 16:20.",
    );
  });

  it("warns when the rain comes back within the window", () => {
    expect(answerNow(series({ 0: 2, 5: 1, 60: 1 }), "nl")?.detail).toContain(
      "Om 15:20 begint het opnieuw.",
    );
  });

  it("covers rain that outlasts the window, from now or from later", () => {
    const all = Object.fromEntries(
      Array.from({ length: 25 }, (_, i) => [i * 5, 1]),
    );
    expect(answerNow(series(all), "nl")?.headline).toEqual([
      "Het blijft",
      "regenen.",
    ]);
    expect(answerNow(series({ 115: 0.4, 120: 0.6 }), "nl")?.detail).toBe(
      "Daarna een lichte bui, het hardst rond 16:20. Het blijft zeker tot 16:20 nat.",
    );
  });

  it("reads two showers with a short pause as one", () => {
    expect(
      answerNow(series({ 10: 1, 15: 1, 25: 1, 30: 1 }), "nl")?.detail,
    ).toContain("van 25 minuten");
  });

  it("ignores history and the hourly model tail, and needs a nowcast", () => {
    expect(answerNow([at(-10, 5), at(180, 5)], "nl")).toBeNull();
    expect(answerNow([], "nl")).toBeNull();
  });
});

describe("answerAt", () => {
  const samples = series({ ...SHOWER, [-30]: 1 }, -60);
  const find = (m: number) =>
    samples.find((s) => s.minutes_ahead === m) as RainSample;

  it("names the shower and its rate at the cursor", () => {
    expect(answerAt(samples, find(40), "nl")).toEqual({
      headline: ["Zware bui,", "5,2 mm/u."],
      detail: "Dit is het hardste moment. Om 15:30 is het droog.",
    });
    expect(answerAt(samples, find(25), "nl").headline[0]).toBe("Lichte bui,");
  });

  it("speaks in the right tense about dry moments", () => {
    expect(answerAt(samples, find(10), "nl")).toEqual({
      headline: ["Dan is", "het droog."],
      detail: "Om 14:45 begint het te regenen.",
    });
    expect(answerAt(samples, find(-60), "nl")).toEqual({
      headline: ["Toen was", "het droog."],
      detail: "Om 13:50 begon het te regenen.",
    });
    expect(answerAt(samples, find(120), "nl").detail).toBe("");
  });
});

describe("shortAnswer", () => {
  it.each([
    [SHOWER, "Droog tot 14:45"],
    [{}, "Zeker tot 16:20 droog"],
    [{ 0: 1 }, "Regen tot 14:25"],
  ])("fits on one line", (wet, expected) => {
    expect(shortAnswer(series(wet), "nl")).toBe(expected);
  });
});
