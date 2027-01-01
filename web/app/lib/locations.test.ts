import { describe, expect, it } from "vitest";
import {
  DEFAULT_LOCATION,
  KNOWN_LOCATIONS,
  findLocationBySlug,
  countryOfPlace,
  isBelgianPlace,
  localName,
} from "./locations";

describe("locations", () => {
  it("starts in the capital", () => {
    expect(DEFAULT_LOCATION.nl.slug).toBe("amsterdam");
    expect(DEFAULT_LOCATION.be.slug).toBe("brussel");
    expect(DEFAULT_LOCATION.de.slug).toBe("berlin");
  });

  it("knows which pages are Belgian cities", () => {
    expect(isBelgianPlace("/locatie/gent")).toBe(true);
    expect(isBelgianPlace("/locatie/utrecht")).toBe(false);
    expect(isBelgianPlace("/locatie/berlin")).toBe(false);
    expect(isBelgianPlace("/kennis")).toBe(false);
  });

  it("calls a city what the language calls it", () => {
    expect(localName("Luik", "fr")).toBe("Liège");
    expect(localName("Luik", "de")).toBe("Lüttich");
    expect(localName("Luik", "nl")).toBe("Luik");
    expect(localName("Keulen", "de")).toBe("Köln");
    expect(localName("Keulen", "en")).toBe("Cologne");
  });

  it("findLocationBySlug is case-insensitive", () => {
    expect(findLocationBySlug("Rotterdam")?.name).toBe("Rotterdam");
    expect(findLocationBySlug("ROTTERDAM")?.name).toBe("Rotterdam");
  });

  it("knows the country of a city", () => {
    expect(countryOfPlace("berlin")).toBe("de");
    expect(countryOfPlace("gent")).toBe("be");
    expect(countryOfPlace("atlantis")).toBeUndefined();
  });

  it("returns null for unknown slug", () => {
    expect(findLocationBySlug("atlantis")).toBeNull();
  });

  it("every location has unique slug", () => {
    const slugs = KNOWN_LOCATIONS.map((l) => l.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("every location lies in one of the three countries", () => {
    for (const loc of KNOWN_LOCATIONS) {
      expect(loc.lat).toBeGreaterThanOrEqual(47.2);
      expect(loc.lat).toBeLessThanOrEqual(55.1);
      expect(loc.lon).toBeGreaterThanOrEqual(2.5);
      expect(loc.lon).toBeLessThanOrEqual(15.1);
    }
  });
});
