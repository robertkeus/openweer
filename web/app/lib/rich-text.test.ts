import { describe, expect, it } from "vitest";
import { parseRichText } from "./rich-text";

describe("parseRichText", () => {
  it("leaves plain text alone", () => {
    expect(parseRichText("5 * 2 = 10")).toEqual([
      { kind: "text", text: "5 * 2 = 10" },
    ]);
  });

  it("finds bold words and links", () => {
    expect(
      parseRichText("**Let op:** lees [dit](/kennis/ijzel) eerst."),
    ).toEqual([
      { kind: "strong", text: "Let op:" },
      { kind: "text", text: " lees " },
      { kind: "link", text: "dit", href: "/kennis/ijzel" },
      { kind: "text", text: " eerst." },
    ]);
  });
});
