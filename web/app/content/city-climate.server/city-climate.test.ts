import { describe, expect, it } from "vitest";
import { LANGUAGES } from "~/i18n/languages";
import { KNOWN_LOCATIONS } from "~/lib/locations";
import { climateOf } from ".";

describe("climateOf", () => {
  it("has a text of its own for every city and language", () => {
    const texts = LANGUAGES.flatMap((lang) =>
      KNOWN_LOCATIONS.map((l) => climateOf(l.slug, lang)?.text),
    );
    expect(texts).not.toContain(undefined);
    expect(new Set(texts).size).toBe(KNOWN_LOCATIONS.length * LANGUAGES.length);
  });

  it("is null for a place without a page", () => {
    expect(climateOf("atlantis", "nl")).toBeNull();
  });
});
