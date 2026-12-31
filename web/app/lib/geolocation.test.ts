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
    [{ lat: 52.52, lon: 13.4 }, true], // Berlin
    [{ lat: 47.41, lon: 10.28 }, true], // Oberstdorf, the south of Germany
    [{ lat: 51.15, lon: 14.99 }, true], // Görlitz, the east of Germany
    [{ lat: 54.91, lon: 8.31 }, true], // Sylt, the north of Germany
    [{ lat: 48.85, lon: 2.35 }, false], // Paris
    [{ lat: 51.51, lon: -0.13 }, true], // London
    [{ lat: 54.6, lon: -5.93 }, true], // Belfast
    [{ lat: 60.15, lon: -1.15 }, true], // Lerwick, the north of the UK
    [{ lat: 56, lon: 5 }, false], // between both areas (the North Sea)
    [{ lat: 40.42, lon: -3.7 }, false], // too far south (Madrid)
    [{ lat: 52.23, lon: 21.01 }, false], // too far east (Warsaw)
    [{ lat: 55.68, lon: 12.57 }, false], // too far north (Copenhagen)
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
