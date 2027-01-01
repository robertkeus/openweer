import { describe, expect, it } from "vitest";
import { LANGUAGES } from "./languages";
import { barePath, langOf, localePath } from "./paths";

describe("langOf", () => {
  it.each([
    ["/", "nl"],
    ["/kennis", "nl"],
    ["/en", "en"],
    ["/fr/", "fr"],
    ["/de/locatie/muenchen", "de"],
    // React Router asks for the data of "/de" and "/de/kennis" like this.
    ["/de.data", "de"],
    ["/de/kennis.data", "de"],
    // Not ours: Dutch, and the router answers with a 404.
    ["/es/kennis", "nl"],
    ["/nl", "nl"],
    ["/denemarken", "nl"],
    ["/kennis/en", "nl"],
  ] as const)("reads %s as %s", (pathname, lang) => {
    expect(langOf(pathname)).toBe(lang);
  });
});

describe("localePath and barePath", () => {
  it("leaves Dutch addresses as they were", () => {
    expect(localePath("nl", "/kennis/ijzel")).toBe("/kennis/ijzel");
    expect(localePath("nl", "/")).toBe("/");
  });

  it("puts the language in front, also of a query or an anchor", () => {
    expect(localePath("de", "/")).toBe("/de");
    expect(localePath("fr", "/kennis/ijzel")).toBe("/fr/kennis/ijzel");
    expect(localePath("en", "/?plaats=utrecht")).toBe("/en?plaats=utrecht");
    expect(localePath("en", "/#radar")).toBe("/en#radar");
  });

  it("goes back to the Dutch address", () => {
    for (const path of ["/", "/kennis", "/locatie/muenchen"]) {
      for (const lang of LANGUAGES) {
        expect(langOf(localePath(lang, path))).toBe(lang);
        expect(barePath(localePath(lang, path))).toBe(path);
      }
    }
  });
});
