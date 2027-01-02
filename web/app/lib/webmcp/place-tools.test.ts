import { afterEach, describe, expect, it, vi } from "vitest";
import { findPlaceTool, showPlaceTool } from "./place-tools";

afterEach(() => vi.unstubAllGlobals());

describe("find_place", () => {
  it("gives coordinates, and the region to tell namesakes apart", async () => {
    vi.stubGlobal("fetch", async () =>
      Response.json([
        {
          osm_id: 1,
          lat: "50.2606",
          lon: "4.9122",
          address: { town: "Dinant", state: "Namur", country_code: "be" },
        },
      ]),
    );
    expect(await findPlaceTool("en", "gb").execute({ name: "Dinant" })).toEqual(
      {
        places: [
          {
            name: "Dinant",
            detail: "Namur, Belgium",
            lat: 50.2606,
            lon: 4.9122,
          },
        ],
      },
    );
  });

  it("refuses input without a name", async () => {
    await expect(findPlaceTool("en", "gb").execute({})).rejects.toThrow("name");
  });
});

describe("show_place_on_radar", () => {
  it("shows the place on the page", async () => {
    const show = vi.fn();
    const place = { name: "Utrecht", lat: 52.09, lon: 5.12 };
    expect(await showPlaceTool(show).execute(place)).toEqual({
      shown: "Utrecht",
    });
    expect(show).toHaveBeenCalledWith(place);
  });

  it("refuses a place the radar doesn't cover", async () => {
    const show = vi.fn();
    const paris = { name: "Paris", lat: 48.85, lon: 2.35 };
    await expect(showPlaceTool(show).execute(paris)).rejects.toThrow("outside");
    expect(show).not.toHaveBeenCalled();
  });
});
