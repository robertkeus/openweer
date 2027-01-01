import { afterEach, expect, it } from "vitest";
import { FORGET_SCRIPT } from "./forget-analytics";

const run = () => new Function(FORGET_SCRIPT)();

afterEach(() => {
  localStorage.clear();
  document.cookie = "_ga=; Max-Age=0; Path=/";
});

it("clears the choice and the cookies of Google Analytics", () => {
  localStorage.setItem("openweer-analytics", "yes");
  document.cookie = `_ga=GA1.1.1; Path=/; Domain=${location.hostname}`;
  run();
  expect(localStorage.getItem("openweer-analytics")).toBeNull();
  expect(document.cookie).not.toContain("_ga");
});

it("leaves every other setting alone", () => {
  localStorage.setItem("theme", "dark");
  run();
  expect(localStorage.getItem("theme")).toBe("dark");
});
