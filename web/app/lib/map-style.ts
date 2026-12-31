/**
 * The basemap in the design's look: white land, grey sea, an ink coastline and
 * a one-degree grid. OpenFreeMap vector tiles, OpenMapTiles schema, no key.
 */

import type { LayerSpecification, StyleSpecification } from "maplibre-gl";
import type { Lang } from "~/i18n/languages";
import { radarTexts } from "~/i18n/texts/radar";
import { MODEL_AREA, UK } from "./geolocation";

const COLORS = {
  light: {
    land: "#ffffff",
    sea: "#ecece9",
    coast: "#0b0b0b",
    lake: "#a3a3a3",
    river: "#d3d3cf",
    grid: "#dededb",
    ink: "#0b0b0b",
    road: "#ecece9",
  },
  dark: {
    land: "#1e1e1e",
    sea: "#0b0b0b",
    coast: "#8c8c8c",
    lake: "#5a5a5a",
    river: "#3a3a3a",
    grid: "#2a2a2a",
    ink: "#ffffff",
    road: "#2e2e2e",
  },
} as const;

/** Radar goes below this layer, so coast, borders and names stay readable. */
export const RADAR_BEFORE = "coast";
/** Greys out what the weather model does not know; shown past the radar only. */
export const MODEL_GAP = "model-gap";
export const MODEL_GAP_LABEL = "model-gap-label";
/** Label layers; each shows the OpenMapTiles place class of the same name. */
export const PLACE_LAYERS = ["town", "city"] as const;
/** Source and layer that keep labels away from the pin. */
export const PIN_SPACE = "pin-space";
/** Square city marker; added to the map at runtime in the ink colour. */
export const DOT_IMAGE = "dot";

type ZoomRamp = ["interpolate", ["linear"], ["zoom"], ...number[]];

const zoom = (...stops: number[]): ZoomRamp => [
  "interpolate",
  ["linear"],
  ["zoom"],
  ...stops,
];

const graticule: GeoJSON.Feature = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "MultiLineString",
    coordinates: [
      ...Array.from({ length: 26 }, (_, i) => [
        [i - 9, 47],
        [i - 9, 61],
      ]),
      ...Array.from({ length: 15 }, (_, i) => [
        [-9, i + 47],
        [16, i + 47],
      ]),
    ],
  },
};

/** Data for the `PIN_SPACE` source. */
export function pinSpace(
  place: { name: string; lat: number; lon: number } | null,
): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: place
      ? [
          {
            type: "Feature",
            properties: { name: place.name },
            geometry: { type: "Point", coordinates: [place.lon, place.lat] },
          },
        ]
      : [],
  };
}

/** Everything around the area of KNMI's model and the UK's, and where to say so. */
function modelGap(): GeoJSON.FeatureCollection {
  const { minLon, minLat, maxLon, maxLat } = MODEL_AREA;
  const around = [
    [-30, 30],
    [50, 30],
    [50, 70],
    [-30, 70],
    [-30, 30],
  ];
  // Both areas as one outline, because they overlap.
  const known = [
    [minLon, minLat],
    [minLon, UK.minLat],
    [UK.minLon, UK.minLat],
    [UK.minLon, UK.maxLat],
    [UK.maxLon, UK.maxLat],
    [UK.maxLon, maxLat],
    [maxLon, maxLat],
    [maxLon, minLat],
    [minLon, minLat],
  ];
  return {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: {},
        geometry: {
          type: "Polygon",
          coordinates: [around, known],
        },
      },
      {
        type: "Feature",
        properties: {},
        geometry: {
          type: "MultiPoint",
          coordinates: [
            [9.6, 48.6],
            [12.4, 48.7],
            [12.6, 51.9],
          ],
        },
      },
    ],
  };
}

/** A place's name in the language of the page, or else its own. */
export function placeLabel(
  lang: Lang,
): ["coalesce", ["get", string], ["get", string]] {
  return ["coalesce", ["get", `name:${lang}`], ["get", "name"]];
}

export function mapStyle(
  theme: keyof typeof COLORS,
  lang: Lang,
): StyleSpecification {
  const c = COLORS[theme];

  const places = (
    id: string,
    minzoom: number,
    size: number | ZoomRamp,
  ): LayerSpecification => ({
    id,
    type: "symbol",
    source: "map",
    "source-layer": "place",
    minzoom,
    filter: ["==", ["get", "class"], id],
    layout: {
      "text-field": placeLabel(lang),
      "text-font": ["Noto Sans Regular"],
      "text-size": size,
      "text-variable-anchor": ["left", "right", "top", "bottom"],
      "text-radial-offset": 0.7,
      "text-justify": "auto",
      "text-padding": 6,
      "icon-image": DOT_IMAGE,
      "symbol-sort-key": ["coalesce", ["get", "rank"], 99],
    },
    paint: {
      "text-color": c.ink,
      "text-halo-color": c.land,
      "text-halo-width": 3,
    },
  });

  const layers: LayerSpecification[] = [
    { id: "land", type: "background", paint: { "background-color": c.land } },
    {
      id: "graticule",
      type: "line",
      source: "graticule",
      paint: { "line-color": c.grid, "line-width": 1 },
    },
    {
      id: "roads",
      type: "line",
      source: "map",
      "source-layer": "transportation",
      minzoom: 8.5,
      filter: ["==", ["get", "class"], "motorway"],
      paint: { "line-color": c.road, "line-width": zoom(8.5, 1, 11, 2.5) },
    },
    {
      id: "rivers",
      type: "line",
      source: "map",
      "source-layer": "waterway",
      filter: ["==", ["get", "class"], "river"],
      paint: { "line-color": c.river, "line-width": zoom(5, 0.8, 10, 2) },
    },
    {
      id: "water",
      type: "fill",
      source: "map",
      "source-layer": "water",
      filter: ["!=", ["get", "class"], "swimming_pool"],
      paint: {
        "fill-color": ["match", ["get", "class"], "river", c.river, c.sea],
      },
    },
    {
      id: MODEL_GAP,
      type: "fill",
      source: MODEL_GAP,
      filter: ["==", ["geometry-type"], "Polygon"],
      paint: { "fill-color": c.grid, "fill-opacity": 0 },
    },
    {
      id: RADAR_BEFORE,
      type: "line",
      source: "map",
      "source-layer": "water",
      filter: ["match", ["get", "class"], ["ocean", "lake"], true, false],
      paint: {
        // Hundreds of small lakes in full ink would drown the coastline.
        "line-color": ["match", ["get", "class"], "lake", c.lake, c.coast],
        "line-width": zoom(5, 0.6, 8, 1, 11, 1.4),
      },
    },
    {
      id: "borders",
      type: "line",
      source: "map",
      "source-layer": "boundary",
      filter: [
        "all",
        ["==", ["get", "admin_level"], 2],
        ["!=", ["get", "maritime"], 1],
      ],
      paint: { "line-color": c.coast, "line-width": zoom(5, 0.8, 10, 1.4) },
    },
    places("town", 8.6, 12),
    places("city", 5.5, zoom(5.5, 12, 9, 14)),
  ];

  layers.push({
    id: MODEL_GAP_LABEL,
    type: "symbol",
    source: MODEL_GAP,
    filter: ["!=", ["geometry-type"], "Polygon"],
    layout: {
      "text-field": radarTexts[lang].noData,
      "text-font": ["Noto Sans Regular"],
      "text-size": 13,
    },
    paint: {
      "text-color": c.ink,
      "text-halo-color": c.grid,
      "text-halo-width": 2,
      "text-opacity": 0,
    },
  });

  // Invisible text where the pin and its label sit, so city names keep clear.
  layers.push({
    id: PIN_SPACE,
    type: "symbol",
    source: PIN_SPACE,
    layout: {
      "text-field": ["concat", "\u2588\u2588 ", ["get", "name"], " \u2588"],
      "text-font": ["Noto Sans Regular"],
      "text-size": 15,
      "text-anchor": "left",
      "text-offset": [-1, 0],
      "text-allow-overlap": true,
    },
    paint: { "text-opacity": 0 },
  });

  return {
    version: 8,
    glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    sources: {
      map: { type: "vector", url: "https://tiles.openfreemap.org/planet" },
      graticule: { type: "geojson", data: graticule },
      [MODEL_GAP]: { type: "geojson", data: modelGap() },
      [PIN_SPACE]: { type: "geojson", data: pinSpace(null) },
    },
    layers,
  };
}

/** Pixels for the square city marker: ink with a land-coloured edge. */
export function dotImage(theme: keyof typeof COLORS): {
  width: number;
  height: number;
  data: Uint8ClampedArray;
} {
  const size = 14;
  const data = new Uint8ClampedArray(size * size * 4);
  const rgb = (hex: string) =>
    [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [ink, edge] = [rgb(COLORS[theme].ink), rgb(COLORS[theme].land)];
  for (let i = 0; i < size * size; i++) {
    const x = i % size;
    const y = Math.floor(i / size);
    const inner = x >= 2 && x < size - 2 && y >= 2 && y < size - 2;
    data.set([...(inner ? ink : edge), 255], i * 4);
  }
  return { width: size, height: size, data };
}
