import { describe, expect, it } from "vitest";
import { isCovered, roundCoord } from "./geolocation";

describe("isCovered", () => {
  it.each([
    [{ lat: 52.37, lon: 4.89 }, true], // Amsterdam
    [{ lat: 50.85, lon: 5.69 }, true], // Maastricht
    [{ lat: 53.22, lon: 6.57 }, true], // Groningen
    [{ lat: 50.85, lon: 4.35 }, true], // Brussels
    [{ lat: 49.57, lon: 5.53 }, true], // Virton, the south of Belgium
    [{ lat: 51.09, lon: 2.59 }, true], // De Panne, the west of Belgium
    [{ lat: 48.85, lon: 2.35 }, false], // Paris
    [{ lat: 52.5, lon: 1.7 }, false], // too far west (UK)
    [{ lat: 52.5, lon: 9.0 }, false], // too far east (DE)
    [{ lat: 54.5, lon: 5.0 }, false], // too far north
  ])("%j -> %s", (c, expected) => {
    expect(isCovered(c)).toBe(expected);
  });
});

describe("roundCoord", () => {
  it("rounds to 4 decimals by default", () => {
    expect(roundCoord(52.3702345)).toBe(52.3702);
  });

  it("respects custom decimals", () => {
    expect(roundCoord(52.378765, 2)).toBe(52.38);
  });
});
