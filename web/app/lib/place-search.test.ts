import { renderHook, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { LanguageContext } from "~/i18n/LanguageContext";
import type { Site } from "~/i18n/site";
import { SiteContext } from "~/i18n/SiteContext";
import { usePlaceSuggestions } from "./place-search";

afterEach(() => vi.unstubAllGlobals());

it("finds places in Belgium and says so", async () => {
  const fetched = vi.fn(async (_url: URL) =>
    Response.json([
      {
        osm_id: 1,
        lat: "50.2606",
        lon: "4.9122",
        name: "Dinant",
        address: { town: "Dinant", state: "Namen", country_code: "be" },
      },
    ]),
  );
  vi.stubGlobal("fetch", fetched);

  const { result } = renderHook(() => usePlaceSuggestions("Dinant"));
  await waitFor(() => expect(result.current.suggestions).toHaveLength(1));

  expect(result.current.suggestions[0]).toMatchObject({
    name: "Dinant",
    detail: "Namen, België",
  });
  const query = fetched.mock.calls[0][0].searchParams;
  expect(query.get("countrycodes")).toBe("nl,be,de,gb");
  expect(query.get("viewbox")).toBe("-8.7,60.9,15.1,47.2");
});

it("knows the big Belgian cities itself, with their country", () => {
  const { result } = renderHook(() => usePlaceSuggestions("Luik"));
  expect(result.current.suggestions[0]).toMatchObject({
    name: "Luik",
    detail: "België",
  });
});

it("finds places in Germany and says so", async () => {
  vi.stubGlobal("fetch", async () =>
    Response.json([
      {
        osm_id: 9,
        lat: "47.5708",
        lon: "10.7004",
        address: { town: "Füssen", state: "Beieren", country_code: "de" },
      },
    ]),
  );
  const { result } = renderHook(() => usePlaceSuggestions("Füssen"));
  await waitFor(() => expect(result.current.suggestions).toHaveLength(1));
  expect(result.current.suggestions[0]).toMatchObject({
    name: "Füssen",
    detail: "Beieren, Duitsland",
  });
});

it("says the country of a German city, except to a German", () => {
  vi.stubGlobal("fetch", async () => Response.json([]));
  const detail = (site: Site) =>
    renderHook(() => usePlaceSuggestions("Hamburg"), {
      wrapper: ({ children }) =>
        createElement(
          SiteContext,
          { value: site },
          createElement(
            LanguageContext,
            { value: site === "de" ? "de" : "nl" },
            children,
          ),
        ),
    }).result.current.suggestions[0].detail;
  expect(detail("nl")).toBe("Duitsland");
  expect(detail("de")).toBeUndefined();
});

it("finds places in the UK, and none between both areas", async () => {
  const place = (osm_id: number, lat: string, lon: string) => ({
    osm_id,
    lat,
    lon,
    address: { city: "Leeds", state: "Engeland", country_code: "gb" },
  });
  vi.stubGlobal("fetch", async () =>
    Response.json([place(1, "53.8", "-1.55"), place(2, "48.85", "2.35")]),
  );
  const { result } = renderHook(() => usePlaceSuggestions("Leeds"));
  await waitFor(() => expect(result.current.suggestions).toHaveLength(1));
  expect(result.current.suggestions[0].detail).toBe(
    "Engeland, Verenigd Koninkrijk",
  );
});

it("shows a town and its district once, and a namesake elsewhere too", async () => {
  const bastogne = (osm_id: number, lat: string, lon: string) => ({
    osm_id,
    lat,
    lon,
    name: "Bastenaken",
    address: { town: "Bastenaken", state: "Luxemburg", country_code: "be" },
  });
  vi.stubGlobal("fetch", async () =>
    Response.json([
      bastogne(1, "50.0023", "5.7173"),
      bastogne(2, "50.0840", "5.7355"),
      bastogne(3, "50.6000", "4.7000"),
    ]),
  );

  const { result } = renderHook(() => usePlaceSuggestions("Bastenaken"));
  await waitFor(() => expect(result.current.suggestions).toHaveLength(2));
  expect(result.current.suggestions.map((s) => s.key)).toEqual([
    "osm-1",
    "osm-3",
  ]);
});

it("finds a city by its Dutch name and by its own in the language", () => {
  const search = (q: string) =>
    renderHook(() => usePlaceSuggestions(q), {
      wrapper: ({ children }) =>
        createElement(LanguageContext, { value: "fr" }, children),
    }).result.current.suggestions.map((s) => s.name);
  vi.stubGlobal("fetch", async () => Response.json([]));
  expect(search("La Haye")).toEqual(["La Haye"]);
  expect(search("Den Haag")).toEqual(["La Haye"]);
});

it("asks OpenStreetMap for names in the language of the page", async () => {
  const fetched = vi.fn(async (_url: URL, _init: RequestInit) =>
    Response.json([]),
  );
  vi.stubGlobal("fetch", fetched);
  renderHook(() => usePlaceSuggestions("Aachen"), {
    wrapper: ({ children }) =>
      createElement(LanguageContext, { value: "de" }, children),
  });
  await waitFor(() => expect(fetched).toHaveBeenCalled());
  expect(fetched.mock.calls[0][1].headers).toEqual({
    "Accept-Language": "de,en",
  });
});
