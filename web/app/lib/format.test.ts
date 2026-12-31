import { describe, expect, it } from "vitest";
import { formatFixed, formatMm, formatPercent, rainVerdict } from "./format";

describe("numbers", () => {
  it("writes the decimal mark of the language", () => {
    expect(formatMm(1.234, "nl")).toBe("1,2");
    expect(formatMm(1.234, "en")).toBe("1.2");
    expect(formatMm(1.234, "fr")).toBe("1,2");
    expect(formatMm(1.234, "de")).toBe("1,2");
    expect(formatFixed(52.1, "en", 2)).toBe("52.10");
  });

  it("puts a space before the percent sign in French and German", () => {
    expect(formatPercent(40, "nl")).toBe("40%");
    expect(formatPercent(40, "en")).toBe("40%");
    expect(formatPercent(40, "fr")).toMatch(/^40\s%$/);
    expect(formatPercent(40, "de")).toMatch(/^40\s%$/);
  });
});

describe("rainVerdict", () => {
  it.each([
    [0.0, "droog"],
    [0.05, "droog"],
    [0.1, "licht"],
    [0.99, "licht"],
    [1.0, "matig"],
    [4.99, "matig"],
    [5.0, "zwaar"],
    [50, "zwaar"],
  ])("%p -> %s", (mm, verdict) => {
    expect(rainVerdict(mm)).toBe(verdict);
  });
});
