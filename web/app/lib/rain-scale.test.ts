import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { dayRainLevel, RAIN_RAMP, rainLevel } from "./rain-scale";

describe("rainLevel", () => {
  it.each([
    [0, 0],
    [0.09, 0],
    [0.1, 1],
    [0.5, 2],
    [1, 3],
    [2, 4],
    [5, 5],
    [10, 6],
    [80, 6],
  ])("puts %s mm/h in class %s", (mm, level) => {
    expect(rainLevel(mm)).toBe(level);
  });
});

describe("dayRainLevel", () => {
  it("treats missing and trace amounts as dry", () => {
    expect([null, 0.05, 0.4, 1.7, 4.6, 11.2].map(dayRainLevel)).toEqual([
      0, 0, 2, 3, 4, 5,
    ]);
  });
});

describe("RAIN_RAMP", () => {
  it("matches the colours in app.css, in both themes", () => {
    const [light, dark] = readFileSync("app/app.css", "utf8").split(
      ":root.dark {",
    );
    for (const [theme, source] of [
      ["light", light],
      ["dark", dark],
    ] as const) {
      RAIN_RAMP[theme].forEach((hex, i) => {
        expect(source).toContain(`--color-rain-${i}: ${hex};`);
      });
    }
  });
});
