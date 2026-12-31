import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { usePlaceSuggestions } from "./place-search";

afterEach(() => vi.unstubAllGlobals());

it("finds places in Belgium and says so", async () => {
  const fetched = vi.fn(async (_url: URL) =>
    Response.json([
      {
        osm_id: 1,
        lat: "50.6451",
        lon: "5.5736",
        name: "Luik",
        address: { city: "Luik", state: "Luik", country_code: "be" },
      },
    ]),
  );
  vi.stubGlobal("fetch", fetched);

  const { result } = renderHook(() => usePlaceSuggestions("Luik"));
  await waitFor(() => expect(result.current.suggestions).toHaveLength(1));

  expect(result.current.suggestions[0]).toMatchObject({
    name: "Luik",
    detail: "Luik, België",
  });
  const query = fetched.mock.calls[0][0].searchParams;
  expect(query.get("countrycodes")).toBe("nl,be,de");
  expect(query.get("viewbox")).toBe("2.4,55.1,15.1,47.2");
});

it("finds places in Germany and says so", async () => {
  vi.stubGlobal("fetch", async () =>
    Response.json([
      {
        osm_id: 9,
        lat: "48.1371",
        lon: "11.5754",
        address: { city: "München", state: "Beieren", country_code: "de" },
      },
    ]),
  );
  const { result } = renderHook(() => usePlaceSuggestions("München"));
  await waitFor(() => expect(result.current.suggestions).toHaveLength(1));
  expect(result.current.suggestions[0]).toMatchObject({
    name: "München",
    detail: "Beieren, Duitsland",
  });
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
