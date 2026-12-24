import { describe, expect, it } from "vitest";
import {
  cellClasses,
  CELLS,
  mapScale,
  pixelClass,
  radarTileUrl,
} from "./radar-tiles";

const TILE = 256;

function tileWith(paint: (x: number, y: number) => readonly number[] | null) {
  const data = new Uint8ClampedArray(TILE * TILE * 4);
  for (let y = 0; y < TILE; y++)
    for (let x = 0; x < TILE; x++) {
      const px = paint(x, y);
      if (px) data.set(px, (y * TILE + x) * 4);
    }
  return data;
}

describe("pixelClass", () => {
  it.each([
    [[155, 195, 241, 130], 1],
    [[31, 93, 208, 220], 3],
    [[245, 159, 45, 250], 5],
    [[192, 38, 211, 255], 6],
    [[0, 0, 0, 0], 0],
  ] as const)("maps server colour %j to class %i", ([r, g, b, a], level) => {
    expect(pixelClass(r, g, b, a)).toBe(level);
  });

  it("survives the rounding of premultiplied alpha", () => {
    expect(pixelClass(153, 196, 243, 130)).toBe(1);
  });
});

describe("cellClasses", () => {
  it("gives one class per 8x8 block, in the right place", () => {
    const cells = cellClasses(
      tileWith((x, y) =>
        x >= 8 && x < 16 && y < 8 ? [31, 93, 208, 220] : null,
      ),
    );
    expect(cells).toHaveLength(CELLS * CELLS);
    expect(cells[1]).toBe(3);
    expect(cells.reduce((a, b) => a + b, 0)).toBe(3);
  });

  it("averages with dry pixels, so a stray pixel does not colour a cell", () => {
    const stray = cellClasses(
      tileWith((x, y) => (x + y === 0 ? [230, 53, 61, 255] : null)),
    );
    expect(stray[0]).toBe(0);
    const half = cellClasses(
      tileWith((x, y) => (x < 4 && y < 8 ? [245, 213, 45, 240] : null)),
    );
    expect(half[0]).toBe(2);
  });
});

describe("radarTileUrl", () => {
  it("carries the theme and leaves the tile coordinates to MapLibre", () => {
    expect(radarTileUrl("20270720T1220Z", "dark")).toBe(
      "radar://dark/20270720T1220Z/{z}/{x}/{y}",
    );
  });
});

describe("mapScale", () => {
  it("halves the cell when a deeper tile level takes over", () => {
    expect(mapScale(7, 52.1).cellKm / mapScale(8, 52.1).cellKm).toBeCloseTo(2);
    expect(mapScale(6.65, 52.1).cellKm).toBeCloseTo(3, 0);
  });

  it("keeps the ruler round and short", () => {
    for (const z of [5.5, 6.6, 7.4, 9]) {
      const { ruler } = mapScale(z, 52.1);
      expect([100, 50, 20, 10, 5, 2]).toContain(ruler.km);
      expect(ruler.px).toBeLessThanOrEqual(110);
    }
  });
});
