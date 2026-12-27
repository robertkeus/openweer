/** Pure view-model for the timeline: one column per radar frame, plus ticks. */

import type { Frame, RainSample } from "~/lib/api";
import { formatHm } from "~/lib/format";
import { type RainLevel, rainLevel } from "~/lib/rain-scale";

/** Where a frame comes from. */
export const KIND_LABEL: Record<Frame["kind"], string> = {
  observed: "Radarmeting",
  nowcast: "Verwachting",
  hourly: "Weermodel",
};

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
export function buildTicks(times: readonly string[]): Tick[] {
  const minutes = times.map((iso) => {
    const [h, m] = formatHm(iso).split(":").map(Number);
    return h * 60 + m;
  });
  for (const step of TICK_STEPS_MIN) {
    const ticks = times
      .map((iso, index) => ({ index, label: formatHm(iso) }))
      .filter(({ index }) => minutes[index] % step === 0);
    if (ticks.length <= MAX_TICKS) return ticks;
  }
  return [];
}

/** "over 40 minuten", "20 minuten geleden", "over 3 uur". */
export function relativeTime(minutes: number): string {
  const abs = Math.abs(minutes);
  if (abs === 0) return "nu";
  const amount = abs < 90 ? `${abs} minuten` : `${Math.round(abs / 60)} uur`;
  return minutes > 0 ? `over ${amount}` : `${amount} geleden`;
}

/** "Nu, 14:20", "Over 40 minuten, 15:00". */
export function momentText(minutes: number, iso: string): string {
  const relative = relativeTime(minutes);
  return `${relative.charAt(0).toUpperCase()}${relative.slice(1)}, ${formatHm(iso)}`;
}

/** Minutes from the "now" frame to this one. */
export function minutesFrom(now: Frame, frame: Frame): number {
  return Math.round((Date.parse(frame.ts) - Date.parse(now.ts)) / MINUTE);
}
