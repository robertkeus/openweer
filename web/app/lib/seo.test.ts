import { describe, expect, it } from "vitest";
import {
  brandedTitle,
  breadcrumbNode,
  pageMeta,
  serializeJsonLd,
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
    expect(brandedTitle("Weer Amsterdam")).toBe("Weer Amsterdam | OpenWeer");
    const long = "Broeikaseffect: hoe het werkt en wat de mens verandert";
    expect(brandedTitle(long)).toBe(long);
  });
});

describe("pageMeta", () => {
  it("points the canonical and the share card at the same address", () => {
    const meta = pageMeta({ title: "T", description: "D", path: "/kennis" });
    const canonical = meta.find((m) => m.rel === "canonical");
    const card = meta.find((m) => m.property === "og:url");
    expect(canonical?.href).toBe("https://openweer.nl/kennis");
    expect(card?.content).toBe(canonical?.href);
  });
});

describe("serializeJsonLd", () => {
  it("can't close the script tag", () => {
    expect(serializeJsonLd({ a: "</script>" })).not.toContain("</script>");
  });
});

describe("breadcrumbNode", () => {
  it("counts from one", () => {
    const node = breadcrumbNode([
      { name: "Radar", path: "/" },
      { name: "Kennis", path: "/kennis" },
    ]) as { itemListElement: { position: number; item: string }[] };
    expect(node.itemListElement[1]).toMatchObject({
      position: 2,
      item: "https://openweer.nl/kennis",
    });
  });
});
