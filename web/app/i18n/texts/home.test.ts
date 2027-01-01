import { describe, expect, it } from "vitest";
import { introOf } from "./home";

describe("introOf", () => {
  it("speaks to Belgium on openweer.be, in Dutch", () => {
    expect(introOf("nl", "be").title).toContain("België");
    expect(introOf("nl", "nl").title).toContain("Nederland");
    expect(introOf("nl")).toEqual(introOf("nl", "copy"));
  });

  it("fits in a search result", () => {
    for (const { title, description } of [
      introOf("nl", "be"),
      introOf("fr", "be"),
    ]) {
      expect(title.length).toBeLessThanOrEqual(60);
      expect(description.length).toBeGreaterThanOrEqual(110);
      expect(description.length).toBeLessThanOrEqual(160);
    }
  });
});
