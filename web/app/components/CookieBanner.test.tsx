import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CONSENT_SCRIPT } from "~/lib/analytics";
import { CookieBanner, CookieSettings } from "./CookieBanner";

const html = document.documentElement;
const tag = () => document.querySelector('script[src*="googletagmanager"]');
const pageViews = () =>
  (window.dataLayer ?? []).filter(
    (entry) => (entry as IArguments)[1] === "page_view",
  ).length;

/** Runs the inline script the way the page does, on the given host. */
function visit(hostname = "openweer.nl") {
  vi.stubGlobal("location", { hostname });
  new Function(CONSENT_SCRIPT)();
  vi.unstubAllGlobals();
  return html.dataset.consent;
}

function renderSite() {
  const element = (
    <>
      <CookieBanner />
      <CookieSettings className="" />
    </>
  );
  const router = createMemoryRouter([{ path: "*", element }]);
  render(<RouterProvider router={router} />);
  return router;
}

const click = (name: string) =>
  userEvent.click(screen.getByRole("button", { name }));

const reset = () => {
  localStorage.clear();
  delete html.dataset.consent;
  delete window.dataLayer;
  tag()?.remove();
};
beforeEach(reset);
afterEach(reset);

describe("CookieBanner", () => {
  it("asks on our own sites and nowhere else", () => {
    expect(visit("localhost")).toBeUndefined();
    expect(visit("openweer.be")).toBe("ask");
    expect(visit("openregenradar.de")).toBe("ask");
    expect(visit("openrainradar.com")).toBe("ask");
    expect(visit()).toBe("ask");
  });

  it("loads nothing from Google before a choice", () => {
    visit();
    renderSite();
    expect(tag()).toBeNull();
    expect(window.dataLayer).toBeUndefined();
  });

  it("loads nothing after a refusal, and remembers it", async () => {
    visit();
    renderSite();
    await click("Weigeren");
    expect(tag()).toBeNull();
    expect(visit()).toBe("no");
  });

  it("counts every page once after consent, and remembers it", async () => {
    visit();
    const router = renderSite();
    await click("Toestaan");
    expect(tag()).not.toBeNull();
    expect(pageViews()).toBe(1);
    await act(() => router.navigate("/privacy"));
    expect(pageViews()).toBe(2);
    expect(visit()).toBe("yes");
  });

  it("hands Google the settings before the tag starts", async () => {
    visit();
    renderSite();
    await click("Toestaan");
    const commands = window.dataLayer?.map((entry) => (entry as IArguments)[0]);
    expect(commands).toEqual(["consent", "set", "js", "event"]);
  });

  it("stops measuring when consent is withdrawn", async () => {
    visit();
    const router = renderSite();
    await click("Toestaan");
    await click("Cookies");
    expect(html.dataset.consent).toBe("ask");
    expect(screen.getByRole("button", { name: "Weigeren" })).toHaveFocus();
    await click("Weigeren");
    await act(() => router.navigate("/privacy"));
    expect(pageViews()).toBe(1);
    expect(window["ga-disable-G-44XHTQJQE4"]).toBe(true);
  });
});
