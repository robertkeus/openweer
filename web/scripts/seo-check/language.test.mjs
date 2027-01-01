import { describe, expect, it } from "vitest";
import { addressOf, langOf, siteOf } from "./language.mjs";

describe("where the checker expects a page", () => {
  const NL = "https://openweer.nl";
  it.each([
    ["nl", "/kennis", false, "https://openweer.nl/kennis"],
    ["nl", "/locatie/gent", true, "https://openweer.be/locatie/gent"],
    ["fr", "/", false, "https://openweer.be/fr"],
    ["fr", "/kennis", false, "https://openweer.be/fr/kennis"],
    ["de", "/", false, "https://openregenradar.de/"],
    ["en", "/kennis", false, "https://openrainradar.com/kennis"],
  ])("%s %s", (lang, page, isBelgianPage, address) => {
    expect(addressOf(lang, page, NL, isBelgianPage)).toBe(address);
  });

  it("knows the language and the site of a local copy", () => {
    expect(langOf("/kennis", "http://en.localhost:3000")).toBe("en");
    expect(langOf("/kennis", "http://de.localhost:3000")).toBe("de");
    expect(langOf("/kennis", "http://localhost:3000")).toBe("nl");
    expect(siteOf("http://en.localhost:3000")).toBe(
      "https://openrainradar.com",
    );
  });
});
