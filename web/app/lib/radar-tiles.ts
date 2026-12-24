/**
 * Redraws the server's radar tiles in the design's look, in the browser.
 *
 * The API keeps serving its original palette, because the released iPhone app
 * depends on it. Here every 256 px tile becomes 32x32 square cells in the blue
 * ramp of the current theme. The iPhone app follows the same rule.
 */

import { RAIN_RAMP } from "./rain-scale";

export type RadarTheme = keyof typeof RAIN_RAMP;

const TILE = 256;
const BLOCK = 8;
export const CELLS = TILE / BLOCK;
/** Drawn at 2x so cells stay sharp on high-density screens. */
const CELL_PX = 16;
const GAP_PX = 1;

/** [r, g, b, class] of the server colormap; its top three bands are our class 6. */
const SERVER_PALETTE = [
  [155, 195, 241, 1],
  [92, 142, 232, 2],
  [31, 93, 208, 3],
  [245, 213, 45, 4],
  [245, 159, 45, 5],
  [230, 53, 61, 6],
  [163, 21, 31, 6],
  [192, 38, 211, 6],
] as const;

/** Class of one server pixel: nearest palette colour, 0 when transparent. */
export function pixelClass(r: number, g: number, b: number, a: number): number {
  if (a < 32) return 0;
  let best = 0;
  let bestDistance = Infinity;
  for (const [pr, pg, pb, level] of SERVER_PALETTE) {
    const d = (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2;
    if (d < bestDistance) {
      bestDistance = d;
      best = level;
    }
  }
  return best;
}

/** Mean class per 8x8 block, rounded; dry pixels count as 0. Row-major 32x32. */
export function cellClasses(rgba: Uint8ClampedArray): Uint8Array {
  const sums = new Uint16Array(CELLS * CELLS);
  for (let y = 0; y < TILE; y++) {
    for (let x = 0; x < TILE; x++) {
      const i = (y * TILE + x) * 4;
      if (rgba[i + 3] === 0) continue;
      const cell = (y >> 3) * CELLS + (x >> 3);
      sums[cell] += pixelClass(rgba[i], rgba[i + 1], rgba[i + 2], rgba[i + 3]);
    }
  }
  return Uint8Array.from(sums, (sum) => Math.round(sum / (BLOCK * BLOCK)));
}

/** Tile URL for MapLibre: our protocol, with the theme it should be drawn in. */
export function radarTileUrl(frameId: string, theme: RadarTheme): string {
  return `radar://${theme}/${frameId}/{z}/{x}/{y}`;
}

async function drawTile(
  url: string,
  signal: AbortSignal,
): Promise<ImageBitmap> {
  const [theme, ...path] = url.replace("radar://", "").split("/");
  const canvas = new OffscreenCanvas(CELLS * CELL_PX, CELLS * CELL_PX);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No 2D canvas available");

  const res = await fetch(`/tiles/${path.join("/")}.png`, { signal });
  // The server writes no file for a tile without rain.
  if (res.status === 404) return canvas.transferToImageBitmap();
  if (!res.ok) throw new Error(`Radar tile returned ${res.status}`);

  const source = await createImageBitmap(await res.blob(), {
    premultiplyAlpha: "none",
    colorSpaceConversion: "none",
  });
  const reader = new OffscreenCanvas(TILE, TILE).getContext("2d", {
    willReadFrequently: true,
  });
  if (!reader) throw new Error("No 2D canvas available");
  reader.drawImage(source, 0, 0, TILE, TILE);
  const classes = cellClasses(reader.getImageData(0, 0, TILE, TILE).data);

  const ramp = RAIN_RAMP[theme === "dark" ? "dark" : "light"];
  classes.forEach((level, i) => {
    if (level === 0) return;
    ctx.fillStyle = ramp[level];
    const size = CELL_PX - GAP_PX;
    ctx.fillRect(
      (i % CELLS) * CELL_PX,
      Math.floor(i / CELLS) * CELL_PX,
      size,
      size,
    );
  });
  return canvas.transferToImageBitmap();
}

/** Registers the `radar://` protocol on MapLibre. Safe to call more than once. */
export function registerRadarProtocol(
  maplibre: typeof import("maplibre-gl"),
): void {
  maplibre.addProtocol("radar", async ({ url }, controller) => ({
    data: await drawTile(url, controller.signal),
  }));
}

const EARTH_M = 40_075_016.686;

export interface MapScale {
  /** Ground size of one radar cell, in km. */
  cellKm: number;
  /** A round distance and its length on screen. */
  ruler: { km: number; px: number };
}

/** Scale of the radar cells and the ruler at a MapLibre zoom level. */
export function mapScale(zoom: number, latitude: number): MapScale {
  const kmPerPx =
    (EARTH_M * Math.cos((latitude * Math.PI) / 180)) / 1000 / (512 * 2 ** zoom);
  const tileZoom = Math.min(10, Math.max(6, Math.round(zoom + 1)));
  const cellKm =
    ((EARTH_M * Math.cos((latitude * Math.PI) / 180)) /
      1000 /
      (TILE * 2 ** tileZoom)) *
    BLOCK;
  const km = [100, 50, 20, 10, 5].find((d) => d / kmPerPx <= 110) ?? 2;
  return { cellKm, ruler: { km, px: km / kmPerPx } };
}
