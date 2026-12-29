import { describe, expect, it } from "vitest";
import { KNOWN_LOCATIONS } from "~/lib/locations";
import { climateOf } from "./city-climate.server";

describe("climateOf", () => {
  it("has a text of its own for every city", () => {
    const texts = KNOWN_LOCATIONS.map((l) => climateOf(l.slug)?.text);
    expect(texts).not.toContain(undefined);
    expect(new Set(texts).size).toBe(KNOWN_LOCATIONS.length);
  });

  it("is null for a place without a page", () => {
    expect(climateOf("atlantis")).toBeNull();
  });
});
