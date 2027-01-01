import { describe, expect, it } from "vitest";
import {
  DEFAULT_LOCATION,
  KNOWN_LOCATIONS,
  LOCATIONS,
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
    expect(DEFAULT_LOCATION.gb.slug).toBe("london");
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
    expect(localName("Londen", "en")).toBe("London");
    expect(localName("Londen", "fr")).toBe("Londres");
  });

  it("findLocationBySlug is case-insensitive", () => {
    expect(findLocationBySlug("Rotterdam")?.name).toBe("Rotterdam");
    expect(findLocationBySlug("ROTTERDAM")?.name).toBe("Rotterdam");
  });

  it("knows the country of a city", () => {
    expect(countryOfPlace("berlin")).toBe("de");
    expect(countryOfPlace("gent")).toBe("be");
    expect(countryOfPlace("belfast")).toBe("gb");
    expect(countryOfPlace("atlantis")).toBeUndefined();
  });

  it("returns null for unknown slug", () => {
    expect(findLocationBySlug("atlantis")).toBeNull();
  });

  it("every location has unique slug", () => {
    const slugs = KNOWN_LOCATIONS.map((l) => l.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it.each([
    ["nl", 50.7, 53.6, 3.3, 7.3],
    ["be", 49.4, 51.6, 2.5, 6.5],
    ["de", 47.2, 55.1, 5.8, 15.1],
    ["gb", 49.9, 60.9, -8.2, 1.8],
  ] as const)(
    "every city of %s lies in that country",
    (country, south, north, west, east) => {
      for (const { lat, lon } of LOCATIONS[country]) {
        expect(lat).toBeGreaterThanOrEqual(south);
        expect(lat).toBeLessThanOrEqual(north);
        expect(lon).toBeGreaterThanOrEqual(west);
        expect(lon).toBeLessThanOrEqual(east);
      }
    },
  );
});
