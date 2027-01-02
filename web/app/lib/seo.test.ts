import { describe, expect, it } from "vitest";
import { LANGUAGES, type Lang } from "~/i18n/languages";
import {
  apiNode,
  appNode,
  brandedTitle,
  breadcrumbNode,
  pageMeta,
  serializeJsonLd,
  siteNodes,
  withoutTrailingSlash,
} from "./seo";

describe("withoutTrailingSlash", () => {
  it("gives every page one address", () => {
    expect(withoutTrailingSlash("/")).toBe("/");
    expect(withoutTrailingSlash("/kennis")).toBe("/kennis");
    expect(withoutTrailingSlash("/kennis/onweer/")).toBe("/kennis/onweer");
  });

  it("never points to another site", () => {
    expect(withoutTrailingSlash("//voorbeeld.nl/")).toBe("/voorbeeld.nl");
  });
});

describe("brandedTitle", () => {
  it("adds the name only when it fits", () => {
    expect(brandedTitle("Weer Amsterdam", "nl")).toBe(
      "Weer Amsterdam | OpenWeer",
    );
    expect(brandedTitle("London rain radar", "en")).toBe(
      "London rain radar | OpenRainRadar",
    );
    const long = "Broeikaseffect: hoe het werkt en wat de mens verandert";
    expect(brandedTitle(long, "nl")).toBe(long);
  });
});

describe("pageMeta", () => {
  it("points the canonical and the share card at the same address", () => {
    const meta = pageMeta({
      title: "T",
      description: "D",
      path: "/kennis",
      lang: "nl",
    });
    const canonical = meta.find((m) => m.rel === "canonical");
    const card = meta.find((m) => m.property === "og:url");
    expect(canonical?.href).toBe("https://openweer.nl/kennis");
    expect(card?.content).toBe(canonical?.href);
  });

  it("keeps a chosen place out of search results", () => {
    const meta = pageMeta({
      title: "T",
      description: "D",
      path: "/",
      lang: "nl",
      unlisted: true,
    });
    expect(meta).toContainEqual({
      name: "robots",
      content: "noindex, follow",
    });
    expect(meta.some((m) => m.tagName === "link")).toBe(false);
  });
});

describe("the languages of a page", () => {
  const metaIn = (lang: Lang, path: string) =>
    pageMeta({ title: "T", description: "D", path, lang });

  it.each([
    ["nl", "https://openweer.nl/kennis", "nl_NL"],
    ["en", "https://openrainradar.com/kennis", "en_GB"],
    ["fr", "https://openweer.be/fr/kennis", "fr_BE"],
    ["de", "https://openregenradar.de/kennis", "de_DE"],
  ] as const)("has its own canonical in %s", (lang, url, locale) => {
    const meta = metaIn(lang, "/kennis");
    expect(meta.find((m) => m.rel === "canonical")?.href).toBe(url);
    expect(meta.find((m) => m.property === "og:url")?.content).toBe(url);
    expect(meta.find((m) => m.property === "og:locale")?.content).toBe(locale);
  });

  it.each(LANGUAGES)("names all languages, also in %s", (lang) => {
    const links = metaIn(lang, "/").filter((m) => m.rel === "alternate");
    expect(links.map((m) => [m.hrefLang, m.href])).toEqual([
      ["nl", "https://openweer.nl/"],
      ["en", "https://openrainradar.com/"],
      ["fr", "https://openweer.be/fr"],
      ["de", "https://openregenradar.de/"],
      ["nl-BE", "https://openweer.be/"],
      ["x-default", "https://openweer.nl/"],
    ]);
  });

  it("tells schema.org the language", () => {
    const site = siteNodes("fr")[1];
    expect(site).toMatchObject({
      inLanguage: "fr-BE",
      url: "https://openweer.be/fr",
    });
  });

  it("gives Belgium a Dutch radar page of its own", () => {
    const meta = pageMeta({
      title: "T",
      description: "D",
      path: "/",
      lang: "nl",
      site: "be",
    });
    const content = (key: string) =>
      meta.find((m) => m.property === key)?.content;
    expect(meta.find((m) => m.rel === "canonical")?.href).toBe(
      "https://openweer.be/",
    );
    expect(content("og:url")).toBe("https://openweer.be/");
    expect(content("og:locale")).toBe("nl_BE");
    expect(siteNodes("nl", "be")[1]).toMatchObject({
      "@id": "https://openweer.be/#website",
      inLanguage: "nl-BE",
    });
  });
});

describe("what assistants can cite", () => {
  it("names the app after the site and points at both stores", () => {
    expect(appNode("de")).toMatchObject({
      "@type": "MobileApplication",
      name: "OpenRegenradar",
      alternateName: "OpenWeer",
      sameAs: [
        "https://apps.apple.com/app/id6769989014",
        "https://play.google.com/store/apps/details?id=nl.openweer.app",
      ],
    });
    expect(appNode("nl")).not.toHaveProperty("alternateName");
  });

  it("says where the API and its explanation are", () => {
    const page = { title: "T", description: "D", path: "/docs" };
    expect(apiNode({ ...page, lang: "en" })).toMatchObject({
      url: "https://openweer.nl/api/mcp",
      documentation: "https://openrainradar.com/docs",
      termsOfService: "https://openrainradar.com/terms",
    });
  });
});

describe("serializeJsonLd", () => {
  it("can't close the script tag", () => {
    expect(serializeJsonLd({ a: "</script>" })).not.toContain("</script>");
  });
});

describe("breadcrumbNode", () => {
  it("counts from one", () => {
    const node = breadcrumbNode(
      [
        { name: "Radar", path: "/" },
        { name: "Kennis", path: "/kennis" },
      ],
      "nl",
    ) as { itemListElement: { position: number; item: string }[] };
    expect(node.itemListElement[1]).toMatchObject({
      position: 2,
      item: "https://openweer.nl/kennis",
    });
  });
});
