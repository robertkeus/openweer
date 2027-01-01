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

  it("names the Belgian institute, and leaves out what it cannot know", () => {
    const gent = climateOf("gent", "nl");
    expect(gent?.source).toBe("KMI, Melle");
    expect(gent?.basis).toContain("CC BY 4.0");
    expect(gent?.figures).toContainEqual({
      name: "Regen per jaar",
      value: "864 mm",
    });

    const antwerpen = climateOf("antwerpen", "fr");
    expect(antwerpen?.source).toBe("IRM, Deurne");
    expect(antwerpen?.basis).toContain("La pluie n’y figure pas");
    expect(antwerpen?.figures.map((f) => f.name)).toEqual([
      "Moyenne annuelle",
      "Jours à 25 °C ou plus",
      "Jours à 30 °C ou plus",
      "Jours de gel",
      "Jour le plus chaud",
      "Jour le plus froid",
    ]);
  });

  it("names the German institute, and gives Dortmund no records", () => {
    const berlin = climateOf("berlin", "de");
    expect(berlin?.source).toBe("DWD, Tempelhof");
    expect(berlin?.basis).toContain("Extremwerte seit 1991");

    const dortmund = climateOf("dortmund", "de");
    expect(dortmund?.source).toBe("DWD, Bochum");
    expect(dortmund?.basis).not.toContain("Extremwerte");
    expect(dortmund?.figures).toHaveLength(5);
  });

  it("names the Met Office and its licence, and counts the days with rain", () => {
    const glasgow = climateOf("glasgow", "en");
    expect(glasgow?.source).toBe("Met Office, Paisley");
    expect(glasgow?.basis).toContain("Open Government Licence v3.0");
    expect(glasgow?.figures).toContainEqual({
      name: "Days with 1 mm of rain or more",
      value: "174",
    });
    const names = climateOf("liverpool", "en")?.figures.map((f) => f.name);
    expect(names).not.toContain("Sunshine per year");
  });
});
