import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { APP_LINK_SCRIPT } from "~/lib/app-link";
import { AppLink } from "./AppLink";

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
const ANDROID =
  "Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36";
const MAC =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15";

/** Runs the inline script the way the page does, as the given browser. */
function visit(userAgent: string, maxTouchPoints = 0) {
  vi.stubGlobal("navigator", { userAgent, maxTouchPoints });
  new Function(APP_LINK_SCRIPT)();
  vi.unstubAllGlobals();
  return document.documentElement.dataset.app;
}

const reset = () => {
  localStorage.clear();
  delete document.documentElement.dataset.app;
};
beforeEach(reset);
afterEach(reset);

describe("AppLink", () => {
  it.each([
    ["iPhone", IPHONE, 5, "ios"],
    ["iPad", MAC, 5, "ios"],
    ["Android", ANDROID, 5, "android"],
    ["Mac", MAC, 0, undefined],
  ])("picks the store for %s", (_, userAgent, touch, expected) => {
    expect(visit(userAgent, touch)).toBe(expected);
  });

  it("links to both stores", () => {
    render(<AppLink />);
    expect(screen.getByRole("link", { name: /App Store/ })).toHaveAttribute(
      "href",
      "https://apps.apple.com/app/id6769989014",
    );
    expect(screen.getByRole("link", { name: /Google Play/ })).toHaveAttribute(
      "href",
      "https://play.google.com/store/apps/details?id=nl.openweer.app",
    );
  });

  it("stays away once closed", async () => {
    visit(IPHONE);
    render(<AppLink />);
    await userEvent.click(screen.getByRole("button", { name: "Sluit" }));
    expect(document.documentElement).not.toHaveAttribute("data-app");
    expect(visit(IPHONE)).toBeUndefined();
  });
});
