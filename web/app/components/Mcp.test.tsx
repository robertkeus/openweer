import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub } from "react-router";
import { expect, it, vi } from "vitest";
import { McpSection } from "./Mcp";

const show = () => {
  const Stub = createRoutesStub([
    { path: "/", Component: () => <McpSection index="02" /> },
  ]);
  render(<Stub />);
};

it("copies the address and links to the docs", async () => {
  const user = userEvent.setup();
  show();
  await user.click(screen.getByRole("button", { name: "Kopieer" }));
  expect(await navigator.clipboard.readText()).toBe(
    "https://openweer.nl/api/mcp",
  );
  expect(screen.getByRole("button", { name: "Gekopieerd" })).toBeVisible();
  expect(
    screen.getByRole("link", { name: "Zo koppel je het" }),
  ).toHaveAttribute("href", "/docs");
});

it("does not claim a copy that the browser refused", async () => {
  const user = userEvent.setup();
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error());
  show();
  await user.click(screen.getByRole("button", { name: "Kopieer" }));
  expect(screen.getByRole("button", { name: "Kopieer" })).toBeVisible();
});
