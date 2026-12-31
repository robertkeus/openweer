/** Pure view-model for the timeline: one column per radar frame, plus ticks. */

import type { Lang } from "~/i18n/languages";
import { radarTexts } from "~/i18n/texts/radar";
import type { Frame, RainSample } from "~/lib/api";
import { formatHm } from "~/lib/format";
import { type RainLevel, rainLevel } from "~/lib/rain-scale";
import { DUTCH_TIME, type TimeZone } from "~/lib/time-zone";

const MINUTE = 60_000;
const MAX_TICKS = 7;
const TICK_STEPS_MIN = [30, 60, 120, 180, 360];

export interface Column {
  key: string;
  /** null: no measurement or forecast for this moment. */
  mm: number | null;
  level: RainLevel;
  kind: Frame["kind"];
}

/** The sample that belongs to a frame: same moment, within half its cadence. */
export function sampleForFrame(
  frame: Frame,
  samples: readonly RainSample[],
): RainSample | null {
  const ts = Date.parse(frame.ts);
  const tolerance = (frame.cadence_minutes / 2) * MINUTE;
  let best: RainSample | null = null;
  let bestDelta = Infinity;
  for (const s of samples) {
    const delta = Math.abs(Date.parse(s.valid_at) - ts);
    if (delta <= tolerance && delta < bestDelta) {
      best = s;
      bestDelta = delta;
    }
  }
  return best;
}

export function buildColumns(
  frames: readonly Frame[],
  samples: readonly RainSample[],
): Column[] {
  return frames.map((frame) => {
    const mm = sampleForFrame(frame, samples)?.mm_per_h ?? null;
    return { key: frame.id, mm, level: rainLevel(mm ?? 0), kind: frame.kind };
  });
}

export interface Tick {
  index: number;
  label: string;
}

/** Time labels on round clock times, as dense as fits. */
export function buildTicks(
  times: readonly string[],
  timeZone: TimeZone = DUTCH_TIME,
): Tick[] {
  const minutes = times.map((iso) => {
    const [h, m] = formatHm(iso, timeZone).split(":").map(Number);
    return h * 60 + m;
  });
  for (const step of TICK_STEPS_MIN) {
    const ticks = times
      .map((iso, index) => ({ index, label: formatHm(iso, timeZone) }))
      .filter(({ index }) => minutes[index] % step === 0);
    if (ticks.length <= MAX_TICKS) return ticks;
  }
  return [];
}

/** "over 40 minuten", "20 minuten geleden", "over 3 uur". */
export function relativeTime(minutes: number, lang: Lang): string {
  const t = radarTexts[lang];
  const abs = Math.abs(minutes);
  if (abs === 0) return t.now;
  return abs < 90
    ? t.relative(abs, "minutes", minutes < 0)
    : t.relative(Math.round(abs / 60), "hours", minutes < 0);
}

/** "Nu, 14:20", "Over 40 minuten, 15:00". */
export function momentText(
  minutes: number,
  iso: string,
  lang: Lang,
  timeZone: TimeZone = DUTCH_TIME,
): string {
  const relative = relativeTime(minutes, lang);
  return `${relative.charAt(0).toUpperCase()}${relative.slice(1)}, ${formatHm(iso, timeZone)}`;
}

/** Minutes from the "now" frame to this one. */
export function minutesFrom(now: Frame, frame: Frame): number {
  return Math.round((Date.parse(frame.ts) - Date.parse(now.ts)) / MINUTE);
}
