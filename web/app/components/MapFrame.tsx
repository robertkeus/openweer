/**
 * The map in its frame: zoom buttons, and the strip that says what you are
 * looking at (legend, cell size, ruler, sources). Server-safe: the map itself
 * loads after hydration, until then the sea colour holds its place.
 */

import { useEffect, useState } from "react";
import { RAIN_LABELS, rainColorVar } from "~/lib/rain-scale";
import type { MapScale } from "~/lib/radar-tiles";
import { Icon } from "./icons";
import type { RadarMapProps } from "./RadarMap.client";

type Props = Omit<RadarMapProps, "onScale" | "onControls"> & {
  /** "strip" is the full legend bar, "note" a small credit in the corner. */
  legend: "strip" | "note" | "responsive";
  zoomButtons?: boolean;
  children?: React.ReactNode;
};

export function MapFrame({
  legend,
  zoomButtons = true,
  children,
  ...map
}: Props) {
  const [RadarMap, setRadarMap] =
    useState<React.ComponentType<RadarMapProps> | null>(null);
  const [scale, setScale] = useState<MapScale | null>(null);
  const [controls, setControls] = useState<{
    zoomIn: () => void;
    zoomOut: () => void;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    void import("./RadarMap.client").then((mod) => {
      if (!cancelled) setRadarMap(() => mod.RadarMap);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const strip = legend !== "note";
  const note = legend !== "strip";

  return (
    <div className="flex size-full flex-col bg-sea">
      <div className="relative min-h-0 flex-1">
        {RadarMap ? (
          <RadarMap {...map} onScale={setScale} onControls={setControls} />
        ) : (
          <p role="status" className="sr-only">
            Kaart laden
          </p>
        )}
        {zoomButtons && controls ? (
          <div className="absolute right-12 top-4 hidden lg:block">
            <button
              type="button"
              className="btn-square"
              aria-label="Zoom in"
              onClick={controls.zoomIn}
            >
              <Icon name="Plus" className="size-5" />
            </button>
            <button
              type="button"
              className="btn-square -mt-px"
              aria-label="Zoom uit"
              onClick={controls.zoomOut}
            >
              <Icon name="Minus" className="size-5" />
            </button>
          </div>
        ) : null}
        {children}
        {note ? (
          <p
            className={`label absolute bottom-0 left-0 bg-bg px-2 py-1 text-[11px] text-muted ${strip ? "lg:hidden" : ""}`}
          >
            © <Knmi />, <Dwd />, <Omt />, <Osm />
          </p>
        ) : null}
      </div>
      {strip ? (
        <div
          className={`label items-center gap-5 border-t border-ink bg-bg pl-4 pr-[var(--gutter)] text-muted ${note ? "hidden lg:flex" : "flex"} h-[50px]`}
        >
          <Legend />
          {scale ? (
            <>
              <p className="hidden whitespace-nowrap xl:block">
                Eén vakje is {formatKm(scale.cellKm)}
              </p>
              <p className="hidden items-center gap-2 whitespace-nowrap xl:flex">
                <span
                  aria-hidden="true"
                  className="h-[5px] bg-ink"
                  style={{ width: scale.ruler.px }}
                />
                {scale.ruler.km} km
              </p>
            </>
          ) : null}
          <p className="ml-auto min-w-0 text-right leading-tight">
            © <Knmi />, <Dwd />, <Omt />, <Osm />
          </p>
        </div>
      ) : null}
    </div>
  );
}

function Legend() {
  return (
    <div
      className="flex gap-3"
      role="img"
      aria-label="Legenda: blauw is regen, van 0,1 tot meer dan 10 millimeter per uur; hoe donkerder, hoe harder. In het donkere thema is lichter harder."
    >
      <div className="flex">
        {RAIN_LABELS.map((label, i) => (
          <span key={label} className="w-[34px] text-ink">
            <span
              className="mb-1 block h-2 w-8"
              style={{ background: rainColorVar(i + 1) }}
            />
            {label}
          </span>
        ))}
      </div>
      <span className="self-end">mm/u</span>
    </div>
  );
}

function formatKm(km: number): string {
  const rounded = km < 2 ? Math.round(km * 2) / 2 : Math.round(km);
  return `${String(Math.max(1, rounded)).replace(".", ",")} km`;
}

const Knmi = () => (
  <a
    className="hover:underline"
    href="https://www.knmi.nl"
    target="_blank"
    rel="noopener noreferrer"
  >
    KNMI
  </a>
);
const Dwd = () => (
  <a
    className="hover:underline"
    href="https://www.dwd.de"
    target="_blank"
    rel="noopener noreferrer"
  >
    DWD
  </a>
);
const Omt = () => (
  <a
    className="hover:underline"
    href="https://www.openmaptiles.org/"
    target="_blank"
    rel="noopener noreferrer"
  >
    OpenMapTiles
  </a>
);
const Osm = () => (
  <a
    className="hover:underline"
    href="https://www.openstreetmap.org/copyright"
    target="_blank"
    rel="noopener noreferrer"
  >
    OpenStreetMap
  </a>
);
