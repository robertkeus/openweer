/**
 * The one rain scale: six classes, one blue ramp. Every chart, list and map
 * cell goes through here, so a colour always means the same amount of rain.
 */

import type { Lang } from "~/i18n/languages";
import { decimalMark } from "./format";

/** Lower bound in mm/h of class 1 to 6. Below the first bound it is dry. */
export const RAIN_BOUNDS = [0.1, 0.5, 1, 2, 5, 10] as const;

export type RainLevel = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** "0,5": where class 1 to 6 starts, for the axis and the legend. */
export function rainBoundLabel(level: number, lang: Lang): string {
  return decimalMark(String(RAIN_BOUNDS[level - 1]), lang);
}

export function rainLevel(mmPerHour: number): RainLevel {
  let level = 0;
  for (const bound of RAIN_BOUNDS) if (mmPerHour >= bound) level += 1;
  return level as RainLevel;
}

export function rainColorVar(level: number): string {
  return `var(--color-rain-${level})`;
}

/** Ramp per theme for canvas work, index = class. Mirrors app.css. */
export const RAIN_RAMP = {
  light: [
    "#e4e4e1",
    "#8fb6ff",
    "#5f95ff",
    "#2f6bf2",
    "#1c4cc4",
    "#123490",
    "#0a1c54",
  ],
  dark: [
    "#2e2e2e",
    "#29498f",
    "#2f62cf",
    "#4b86fa",
    "#82aeff",
    "#b4cfff",
    "#e9f1ff",
  ],
} as const;

/** Class for a whole day's total, so the daily list can use the same squares. */
export function dayRainLevel(mm: number | null): RainLevel {
  if (mm === null || mm < 0.1) return 0;
  if (mm <= 1) return 2;
  if (mm <= 4) return 3;
  if (mm <= 10) return 4;
  return 5;
}
