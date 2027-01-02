/** Tools for the agent in the browser that the server doesn't have. */

import { z } from "zod";
import type { Lang } from "~/i18n/languages";
import { isCovered } from "~/lib/geolocation";
import type { Country } from "~/lib/locations";
import { searchPlaces } from "~/lib/place-search";
import type { PageTool } from "./browser";

interface Place {
  name: string;
  lat: number;
  lon: number;
}

const FindInput = z.object({
  name: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .describe("Name of a city, town or village, e.g. Utrecht"),
});

const FindOutput = z.object({
  places: z.array(
    z.object({
      name: z.string(),
      detail: z.string().optional().describe("Region or country"),
      lat: z.number(),
      lon: z.number(),
    }),
  ),
});

/** The other tools take coordinates; this is where an agent gets them. */
export function findPlaceTool(lang: Lang, home: Country): PageTool {
  return {
    name: "find_place",
    description:
      "Find the coordinates of a city, town or village in the Netherlands, Belgium, Germany or the United Kingdom. Use this first: the weather tools take `lat` and `lon`. When several places share a name, `detail` tells them apart. An empty list means no such place was found.",
    inputSchema: z.toJSONSchema(FindInput),
    outputSchema: z.toJSONSchema(FindOutput),
    effect: "none",
    untrusted: true,
    execute: async (input, signal) => {
      const { name } = FindInput.parse(input);
      const places = await searchPlaces(name, lang, home, signal);
      return FindOutput.parse({ places });
    },
  };
}

const ShowInput = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .describe("Name to show on the page, e.g. Utrecht"),
  lat: z.number().describe("Latitude, e.g. 52.09"),
  lon: z.number().describe("Longitude, e.g. 5.12"),
});

const ShowOutput = z.object({ shown: z.string() });

/** Does what the visitor does with the search box. */
export function showPlaceTool(show: (place: Place) => void): PageTool {
  return {
    name: "show_place_on_radar",
    description:
      "Show a place on this page: the rain radar moves there and the page shows its rain, current weather and forecast. The browser remembers it as the visitor's place. Get the coordinates from find_place.",
    inputSchema: z.toJSONSchema(ShowInput),
    outputSchema: z.toJSONSchema(ShowOutput),
    effect: "modifies",
    execute: async (input) => {
      const place = ShowInput.parse(input);
      if (!isCovered(place))
        throw new Error(
          "That place is outside the Netherlands, Belgium, Germany and the United Kingdom.",
        );
      show(place);
      return { shown: place.name };
    },
  };
}
