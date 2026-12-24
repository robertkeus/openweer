/**
 * Pure helpers for slicing the frames manifest by kind and computing the
 * tile URL for a given (frame, z, x, y).
 */

import type { Frame } from "./api";

export type FrameKind = Frame["kind"];

export function tileUrlTemplate(frame: Frame): string {
  return `/tiles/${frame.id}/{z}/{x}/{y}.png`;
}

export function partitionFrames(frames: readonly Frame[]) {
  const observed: Frame[] = [];
  const nowcast: Frame[] = [];
  const hourly: Frame[] = [];
  for (const f of frames) {
    if (f.kind === "observed") observed.push(f);
    else if (f.kind === "nowcast") nowcast.push(f);
    else hourly.push(f);
  }
  observed.sort(byTs);
  nowcast.sort(byTs);
  hourly.sort(byTs);
  return { observed, nowcast, hourly };
}

/** Past observations to retain on the slider (in milliseconds). */
const HISTORY_WINDOW_MS = 2 * 60 * 60 * 1000; // 2h

/** User-selectable forecast horizons. +2h is the radar-only nowcast horizon;
 *  longer values bring in HARMONIE hourly forecast frames. */
export const FORECAST_HORIZON_HOURS = [2, 3, 6, 8, 12, 24] as const;
export type ForecastHorizonHours = (typeof FORECAST_HORIZON_HOURS)[number];
export const DEFAULT_FORECAST_HORIZON_HOURS: ForecastHorizonHours = 2;

export function defaultPlayableFrames(
  frames: readonly Frame[],
  forecastHours: ForecastHorizonHours = DEFAULT_FORECAST_HORIZON_HOURS,
): Frame[] {
  /**
   * Auto-loop range: a rolling window of past observed history plus
   * forward nowcast (and hourly forecast tail when present). Sorted
   * globally by timestamp so the slider reads left-to-right as past →
   * future regardless of how many overlapping ingest cycles produced
   * the manifest.
   *
   * The window is anchored on the latest observed frame: HISTORY_WINDOW_MS
   * before, FORECAST_WINDOW_MS after. This keeps tick density readable
   * even when the manifest holds many days of data.
   */
  const { observed, nowcast, hourly } = partitionFrames(frames);
  if (!observed.length && !nowcast.length && !hourly.length) return [];
  const all = [...observed, ...nowcast, ...hourly].sort(byTs);

  const lastObserved = observed.length ? observed[observed.length - 1] : null;
  const anchorMs = lastObserved
    ? new Date(lastObserved.ts).getTime()
    : new Date(all[all.length - 1].ts).getTime();
  const minTs = anchorMs - HISTORY_WINDOW_MS;
  const maxTs = anchorMs + forecastHours * 60 * 60 * 1000;

  return all.filter((f) => {
    const t = new Date(f.ts).getTime();
    return t >= minTs && t <= maxTs;
  });
}

/** A measurement this recent still counts as "now". */
const NOW_TOLERANCE_MS = 30 * 60 * 1000;

/**
 * The frame that means "now": the latest radar measurement, because the answer
 * and the point forecast count from it. Falls back to the frame closest to the
 * clock when there is no recent measurement. 0 if empty.
 */
export function findCurrentIndex(playable: readonly Frame[]): number {
  const nowMs = Date.now();
  let closest = 0;
  let closestDelta = Number.POSITIVE_INFINITY;
  let measured = -1;
  playable.forEach((f, i) => {
    const delta = Math.abs(new Date(f.ts).getTime() - nowMs);
    if (f.kind === "observed" && delta <= NOW_TOLERANCE_MS) measured = i;
    if (delta < closestDelta) {
      closestDelta = delta;
      closest = i;
    }
  });
  return measured >= 0 ? measured : closest;
}

function byTs(a: Frame, b: Frame): number {
  return new Date(a.ts).getTime() - new Date(b.ts).getTime();
}
