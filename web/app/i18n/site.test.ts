import { describe, expect, it } from "vitest";
import { countryOf, hrefOn, isServedOn, pageUrl, siteOf } from "./site";

describe("siteOf", () => {
  it.each([
    ["openweer.nl", "nl"],
    ["www.openweer.nl", "nl"],
    ["openweer.be", "be"],
    ["WWW.OpenWeer.be", "be"],
    ["be.localhost", "be"],
    ["localhost", "copy"],
    ["openweer.be.example.com", "copy"],
  ])("%s is %s", (host, site) => {
    expect(siteOf(host)).toBe(site);
  });
});

describe("pageUrl", () => {
  it.each([
    ["nl", "/kennis", "https://openweer.nl/kennis"],
    ["en", "/locatie/gent", "https://openweer.nl/en/locatie/gent"],
    ["fr", "/", "https://openweer.be/fr"],
    ["fr", "/kennis", "https://openweer.be/fr/kennis"],
    ["nl", "/locatie/gent", "https://openweer.be/locatie/gent"],
    ["nl", "/locatie/gent#dagen", "https://openweer.be/locatie/gent#dagen"],
    ["nl", "/locatie/utrecht", "https://openweer.nl/locatie/utrecht"],
  ] as const)("gives %s %s one home on every site", (lang, path, url) => {
    for (const site of ["nl", "be", "copy"] as const)
      expect(pageUrl(lang, path, site)).toBe(url);
  });

  it("has a Dutch radar page for each country", () => {
    expect(pageUrl("nl", "/", "nl")).toBe("https://openweer.nl/");
    expect(pageUrl("nl", "/", "be")).toBe("https://openweer.be/");
    expect(pageUrl("nl", "/")).toBe("https://openweer.nl/");
  });
});

describe("what a site serves", () => {
  it("keeps a Belgian reader on openweer.be in Dutch and French", () => {
    for (const path of ["/", "/kennis", "/locatie/utrecht", "/locatie/gent"]) {
      expect(isServedOn("be", "nl", path)).toBe(true);
      expect(isServedOn("be", "fr", path)).toBe(true);
      expect(isServedOn("be", "de", path)).toBe(false);
    }
  });

  it("sends French and the Belgian cities in Dutch from .nl to .be", () => {
    expect(hrefOn("nl", "fr", "/kennis")).toBe("https://openweer.be/fr/kennis");
    expect(hrefOn("nl", "nl", "/locatie/gent")).toBe(
      "https://openweer.be/locatie/gent",
    );
    expect(hrefOn("nl", "en", "/locatie/gent")).toBe("/en/locatie/gent");
    expect(hrefOn("be", "en", "/?plaats=gent")).toBe(
      "https://openweer.nl/en?plaats=gent",
    );
  });

  it("lets a copy serve everything itself", () => {
    expect(hrefOn("copy", "fr", "/locatie/gent")).toBe("/fr/locatie/gent");
  });

  it("never sends a page to a site that sends it back", () => {
    for (const lang of ["nl", "en", "fr", "de"] as const)
      for (const path of ["/", "/kennis", "/locatie/gent", "/locatie/utrecht"])
        for (const site of ["nl", "be"] as const) {
          const home = siteOf(new URL(pageUrl(lang, path, site)).hostname);
          expect(isServedOn(home, lang, path)).toBe(true);
        }
  });
});

describe("countryOf", () => {
  it("is Belgium on openweer.be and in French", () => {
    expect(countryOf("be", "nl")).toBe("be");
    expect(countryOf("copy", "fr")).toBe("be");
    expect(countryOf("nl", "nl")).toBe("nl");
    expect(countryOf("nl", "de")).toBe("nl");
  });
});
