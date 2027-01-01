import { describe, expect, it } from "vitest";
import {
  countryOf,
  hrefOn,
  isServedOn,
  langOfPage,
  langOfRequest,
  langOn,
  pageUrl,
  siteOf,
} from "./site";

describe("siteOf", () => {
  it.each([
    ["openweer.nl", "nl"],
    ["www.openweer.nl", "nl"],
    ["openweer.be", "be"],
    ["WWW.OpenWeer.be", "be"],
    ["be.localhost", "be"],
    ["openregenradar.de", "de"],
    ["de.localhost", "de"],
    ["openrainradar.com", "gb"],
    ["www.openrainradar.com", "gb"],
    ["en.localhost", "gb"],
    ["localhost", "copy"],
    ["openweer.be.example.com", "copy"],
  ])("%s is %s", (host, site) => {
    expect(siteOf(host)).toBe(site);
  });
});

describe("pageUrl", () => {
  it.each([
    ["nl", "/kennis", "https://openweer.nl/kennis"],
    ["en", "/locatie/gent", "https://openrainradar.com/locatie/gent"],
    ["fr", "/", "https://openweer.be/fr"],
    ["fr", "/kennis", "https://openweer.be/fr/kennis"],
    ["nl", "/locatie/gent", "https://openweer.be/locatie/gent"],
    ["nl", "/locatie/gent#dagen", "https://openweer.be/locatie/gent#dagen"],
    ["nl", "/locatie/utrecht", "https://openweer.nl/locatie/utrecht"],
    ["nl", "/locatie/berlin", "https://openweer.nl/locatie/berlin"],
    ["en", "/locatie/berlin", "https://openrainradar.com/locatie/berlin"],
    ["en", "/", "https://openrainradar.com/"],
    ["en", "/locatie/london", "https://openrainradar.com/locatie/london"],
    ["nl", "/locatie/london", "https://openweer.nl/locatie/london"],
    ["de", "/", "https://openregenradar.de/"],
    ["de", "/?plaats=berlin", "https://openregenradar.de/?plaats=berlin"],
    ["de", "/locatie/berlin", "https://openregenradar.de/locatie/berlin"],
  ] as const)("gives %s %s one home on every site", (lang, path, url) => {
    for (const site of ["nl", "be", "de", "gb", "copy"] as const)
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
    expect(hrefOn("nl", "nl", "/locatie/utrecht")).toBe("/locatie/utrecht");
  });

  it("keeps German on openregenradar.de, without a prefix", () => {
    expect(hrefOn("de", "de", "/kennis")).toBe("/kennis");
    expect(hrefOn("nl", "de", "/kennis")).toBe(
      "https://openregenradar.de/kennis",
    );
    expect(hrefOn("copy", "de", "/kennis")).toBe("/de/kennis");
    expect(hrefOn("de", "nl", "/kennis")).toBe("https://openweer.nl/kennis");
    expect(hrefOn("de", "fr", "/")).toBe("https://openweer.be/fr");
  });

  it("keeps English on openrainradar.com, without a prefix", () => {
    expect(hrefOn("gb", "en", "/kennis")).toBe("/kennis");
    expect(hrefOn("nl", "en", "/kennis")).toBe(
      "https://openrainradar.com/kennis",
    );
    expect(hrefOn("be", "en", "/?plaats=gent")).toBe(
      "https://openrainradar.com/?plaats=gent",
    );
    expect(hrefOn("copy", "en", "/kennis")).toBe("/en/kennis");
    expect(hrefOn("gb", "nl", "/kennis")).toBe("https://openweer.nl/kennis");
    expect(hrefOn("gb", "de", "/")).toBe("https://openregenradar.de/");
  });

  it("lets a copy serve everything itself", () => {
    expect(hrefOn("copy", "fr", "/locatie/gent")).toBe("/fr/locatie/gent");
  });

  it("never sends a page to a site that sends it back", () => {
    for (const lang of ["nl", "en", "fr", "de"] as const)
      for (const path of ["/", "/kennis", "/locatie/gent", "/locatie/utrecht"])
        for (const site of ["nl", "be", "de", "gb"] as const) {
          const home = siteOf(new URL(pageUrl(lang, path, site)).hostname);
          expect(isServedOn(home, lang, path)).toBe(true);
        }
  });
});

describe("the language of an address", () => {
  it("is the site's own without a prefix", () => {
    expect(langOn("de", "/kennis")).toBe("de");
    expect(langOn("de", "/_root.data")).toBe("de");
    expect(langOn("de", "/en/kennis")).toBe("en");
    expect(langOn("gb", "/kennis")).toBe("en");
    expect(langOn("gb", "/_root.data")).toBe("en");
    expect(langOn("gb", "/fr/kennis")).toBe("fr");
    expect(langOn("nl", "/kennis")).toBe("nl");
    expect(langOn("copy", "/de/kennis")).toBe("de");
  });

  it("is the same for a loader and for a meta function", () => {
    const at = (url: string) => langOfRequest(new Request(url));
    expect(at("https://openregenradar.de/kennis")).toBe("de");
    expect(at("https://openrainradar.com/kennis")).toBe("en");
    expect(at("https://openweer.nl/kennis")).toBe("nl");
    const location = { pathname: "/kennis" };
    expect(
      langOfPage({ location, matches: [{ loaderData: { site: "de" } }] }),
    ).toBe("de");
    // The root loader can have failed; the error page still needs a language.
    expect(langOfPage({ location, matches: [undefined] })).toBe("nl");
  });
});

describe("countryOf", () => {
  it("is Belgium on openweer.be and in French", () => {
    expect(countryOf("be", "nl")).toBe("be");
    expect(countryOf("copy", "fr")).toBe("be");
    expect(countryOf("nl", "nl")).toBe("nl");
  });

  it("is Germany in German, wherever it is read", () => {
    expect(countryOf("de", "de")).toBe("de");
    expect(countryOf("copy", "de")).toBe("de");
  });

  it("is the United Kingdom in English", () => {
    expect(countryOf("gb", "en")).toBe("gb");
    expect(countryOf("copy", "en")).toBe("gb");
  });
});
