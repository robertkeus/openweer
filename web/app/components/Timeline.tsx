/**
 * The hero control: play, scrub in 5-minute steps, choose how far ahead.
 * Pointer and touch drive the columns directly; a native range input under
 * the same area carries keyboard and screen reader use.
 */

import { useCallback, useMemo, useRef } from "react";
import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { radarTexts } from "~/i18n/texts/radar";
import type { Frame, RainSample } from "~/lib/api";
import {
  FORECAST_HORIZON_HOURS,
  type ForecastHorizonHours,
} from "~/lib/frames";
import { formatHm, formatMm } from "~/lib/format";
import { useTimeZone } from "~/lib/time-zone";
import { Icon } from "./icons";
import { RainColumns } from "./RainColumns";
import {
  buildColumns,
  buildTicks,
  minutesFrom,
  relativeTime,
} from "./timeline-model";

interface Props {
  frames: Frame[];
  currentIndex: number;
  /** Index of the frame closest to wall-clock time (the "Nu" anchor). */
  nowIndex?: number;
  isPlaying: boolean;
  /** Point-rain samples for the chosen place. */
  rainSamples?: readonly RainSample[];
  horizonHours?: ForecastHorizonHours;
  onHorizonChange?: (next: ForecastHorizonHours) => void;
  onSeek: (index: number) => void;
  onTogglePlay: () => void;
  /** Shown in place of the horizon picker, e.g. while no place is chosen. */
  hint?: string;
  /** On phones only the chart: the map carries the player (see MapOverlays). */
  playerOnMap?: boolean;
}

export function Timeline({
  frames,
  currentIndex,
  nowIndex = 0,
  isPlaying,
  rainSamples,
  horizonHours,
  onHorizonChange,
  onSeek,
  onTogglePlay,
  hint,
  playerOnMap = false,
}: Props) {
  const lang = useLanguage();
  const timeZone = useTimeZone();
  const t = useTexts(radarTexts);
  const plotRef = useRef<HTMLDivElement>(null);
  const columns = useMemo(
    () => buildColumns(frames, rainSamples ?? []),
    [frames, rainSamples],
  );
  const ticks = useMemo(
    () =>
      buildTicks(
        frames.map((f) => f.ts),
        timeZone,
      ),
    [frames, timeZone],
  );

  const seekToPointer = useCallback(
    (clientX: number) => {
      const el = plotRef.current;
      if (!el) return;
      const { left, width } = el.getBoundingClientRect();
      const next = Math.floor(((clientX - left) / width) * frames.length);
      const index = Math.min(frames.length - 1, Math.max(0, next));
      if (index === currentIndex) return;
      navigator.vibrate?.(4);
      onSeek(index);
    },
    [currentIndex, frames.length, onSeek],
  );

  const current = frames[currentIndex];
  if (!current) return null;

  const minutes = minutesFrom(frames[nowIndex] ?? current, current);
  const mm = columns[currentIndex].mm;
  const time = formatHm(current.ts, timeZone);
  const valueText = [
    time,
    relativeTime(minutes, lang),
    mm === null ? null : mm < 0.1 ? t.dry : t.amountPerHour(formatMm(mm, lang)),
    t.kind[current.kind].toLowerCase(),
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div
      role="group"
      aria-label={t.timeline}
      className={`wrap grid grid-cols-[auto_1fr] items-start gap-x-6 border-t border-ink bg-bg lg:grid-cols-[204px_1fr_204px] lg:pb-6 lg:pt-[18px] ${playerOnMap ? "pb-2 pt-3" : "gap-y-3.5 py-3.5"}`}
    >
      <div
        className={`items-center gap-3.5 lg:flex lg:gap-4 lg:pt-2.5 ${playerOnMap ? "hidden" : "flex"}`}
      >
        <button
          type="button"
          onClick={onTogglePlay}
          aria-pressed={isPlaying}
          aria-label={isPlaying ? t.pause : t.play}
          className="btn-square size-11 bg-ink text-on-ink lg:size-16"
        >
          <Icon
            name={isPlaying ? "Pause" : "Play"}
            className="size-5 lg:size-6"
          />
        </button>
        <div>
          <p className="display text-[30px] tabular-nums lg:text-[44px]">
            {time}
          </p>
          <p className="label mt-0.5 text-muted lg:mt-1.5">
            {t.kind[current.kind]}
          </p>
        </div>
      </div>

      <div className="relative col-span-2 row-start-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-ink lg:col-span-1 lg:col-start-2 lg:row-start-1">
        <RainColumns
          columns={columns}
          ticks={ticks}
          nowIndex={nowIndex}
          cursorIndex={currentIndex}
          cursorLabel={time}
        />
        <div
          ref={plotRef}
          className="absolute inset-y-0 left-7 right-0 cursor-ew-resize touch-pan-y lg:left-11"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            seekToPointer(e.clientX);
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId))
              seekToPointer(e.clientX);
          }}
        />
        <input
          type="range"
          min={0}
          max={frames.length - 1}
          step={1}
          value={currentIndex}
          onChange={(e) => onSeek(Number(e.target.value))}
          onKeyDown={(e) => {
            if (e.key !== " ") return;
            e.preventDefault();
            onTogglePlay();
          }}
          aria-label={t.timePicker}
          aria-valuetext={valueText}
          className="pointer-events-none absolute inset-0 size-full opacity-0"
        />
      </div>

      <div className="hidden lg:col-start-3 lg:block lg:pt-1">
        {hint ? (
          <p className="pt-6 text-sm text-muted">{hint}</p>
        ) : horizonHours !== undefined && onHorizonChange ? (
          <Horizon
            value={horizonHours}
            onChange={onHorizonChange}
            until={frames[frames.length - 1].ts}
          />
        ) : null}
      </div>
    </div>
  );
}

function Horizon({
  value,
  onChange,
  until,
}: {
  value: ForecastHorizonHours;
  onChange: (next: ForecastHorizonHours) => void;
  until: string;
}) {
  const timeZone = useTimeZone();
  const t = useTexts(radarTexts);
  return (
    <fieldset>
      <legend className="label mb-3 text-muted">{t.hoursAhead}</legend>
      <div className="flex border border-ink">
        {FORECAST_HORIZON_HOURS.map((h) => (
          <label
            key={h}
            className="grid h-11 flex-1 cursor-pointer place-items-center text-sm font-medium tabular-nums has-[:checked]:bg-ink has-[:checked]:text-on-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
          >
            <input
              type="radio"
              name="horizon"
              value={h}
              checked={h === value}
              onChange={() => onChange(h)}
              aria-label={t.horizonLabel(h)}
              className="sr-only"
            />
            {h}
          </label>
        ))}
      </div>
      <p className="label mt-3 text-muted">
        {t.horizonUntil(value !== 2, formatHm(until, timeZone))}
      </p>
    </fieldset>
  );
}
