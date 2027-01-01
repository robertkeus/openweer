import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, it } from "vitest";
import { LanguageContext } from "~/i18n/LanguageContext";
import type { Lang } from "~/i18n/languages";
import type { PlacesResponse } from "~/lib/api";
import { PlacesGrid } from "./PlacesGrid";

/** Dry for two hours, from 12:00 UTC on New Year's Day. */
const dry = (name: string) => ({
  name,
  lat: name === "Londen" ? 51.51 : 52.37,
  lon: name === "Londen" ? -0.13 : 4.89,
  temperature_c: 4,
  samples: [0, 60, 120].map((minutes) => ({
    minutes_ahead: minutes,
    mm_per_h: 0,
    valid_at: new Date(Date.UTC(2027, 0, 1, 12, minutes)).toISOString(),
  })),
});
const places: PlacesResponse = {
  analysis_at: "2027-01-01T12:00:00Z",
  places: [dry("Londen"), dry("Amsterdam")],
};

const show = (lang: Lang) =>
  render(
    <LanguageContext value={lang}>
      <MemoryRouter>
        <PlacesGrid places={places} except="leeds" index="03" />
      </MemoryRouter>
    </LanguageContext>,
  );

it("gives every city its own clock", () => {
  show("en");
  const line = (name: RegExp) => screen.getByText(name).closest("a");
  expect(line(/^London$/)).toHaveTextContent("Dry until at least 14:00");
  expect(line(/^Amsterdam$/)).toHaveTextContent("Dry until at least 15:00");
});

it("opens with the British cities in English, and keeps the others folded", () => {
  show("en");
  const first = screen.getAllByRole("list")[0];
  expect(within(first).getByText("London")).toBeInTheDocument();
  expect(within(first).queryByText("Amsterdam")).toBeNull();
  const folded = [...document.querySelectorAll("summary")];
  expect(folded.map((s) => s.textContent)).toEqual([
    "The Netherlands",
    "Belgium",
    "Germany",
  ]);
});
