/** Double-click or double-tap on the map picks a place instead of zooming. */

import type { Map as MapLibreMap } from "maplibre-gl";
import type { Lang } from "~/i18n/languages";
import { placeTexts } from "~/i18n/texts/place";
import { formatFixed } from "./format";
import { isCovered, roundCoord } from "./geolocation";
import { reverseGeocode } from "./use-geolocation";

export interface PickedPlace {
  name: string;
  lat: number;
  lon: number;
}

const DOUBLE_TAP_MS = 350;
const DOUBLE_TAP_PX = 24;

/** Returns a function that removes the listeners again. */
export function listenForPicks(
  map: MapLibreMap,
  lang: Lang,
  onPick: (place: PickedPlace) => void,
): () => void {
  const canvas = map.getCanvasContainer();

  const pick = (x: number, y: number) => {
    const { lng, lat } = map.unproject([x, y]);
    if (!isCovered({ lat, lon: lng })) return;
    const place = { lat: roundCoord(lat), lon: roundCoord(lng) };
    const fallback = placeTexts[lang].coordinates(
      formatFixed(place.lat, lang, 2),
      formatFixed(place.lon, lang, 2),
    );
    void reverseGeocode(place.lat, place.lon, lang).then((name) =>
      onPick({ ...place, name: name ?? fallback }),
    );
  };

  const onDoubleClick = (ev: MouseEvent) => {
    ev.preventDefault();
    pick(ev.offsetX, ev.offsetY);
  };

  // dblclick is unreliable on touch screens: detect two taps in one spot.
  let last = { ts: 0, x: 0, y: 0 };
  const onPointerDown = (ev: PointerEvent) => {
    if (ev.pointerType !== "touch") return;
    const isDouble =
      ev.timeStamp - last.ts < DOUBLE_TAP_MS &&
      Math.abs(ev.clientX - last.x) < DOUBLE_TAP_PX &&
      Math.abs(ev.clientY - last.y) < DOUBLE_TAP_PX;
    last = isDouble
      ? { ts: 0, x: 0, y: 0 }
      : { ts: ev.timeStamp, x: ev.clientX, y: ev.clientY };
    if (!isDouble) return;
    ev.preventDefault();
    const rect = canvas.getBoundingClientRect();
    pick(ev.clientX - rect.left, ev.clientY - rect.top);
  };

  canvas.addEventListener("dblclick", onDoubleClick);
  canvas.addEventListener("pointerdown", onPointerDown);
  return () => {
    canvas.removeEventListener("dblclick", onDoubleClick);
    canvas.removeEventListener("pointerdown", onPointerDown);
  };
}
