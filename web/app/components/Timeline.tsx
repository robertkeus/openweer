/**
 * The hero control: play, scrub in 5-minute steps, choose how far ahead.
 * Pointer and touch drive the columns directly; a native range input under
 * the same area carries keyboard and screen reader use.
 */

import { useCallback, useMemo, useRef } from "react";
import type { Frame, RainSample } from "~/lib/api";
import {
  FORECAST_HORIZON_HOURS,
  type ForecastHorizonHours,
} from "~/lib/frames";
import { formatHm, formatMm } from "~/lib/format";
import { Icon } from "./icons";
import { RainColumns } from "./RainColumns";
import { buildColumns, buildTicks, relativeTime } from "./timeline-model";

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
}

const KIND_LABEL: Record<Frame["kind"], string> = {
  observed: "Radarmeting",
  nowcast: "Verwachting",
  hourly: "Weermodel",
};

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
}: Props) {
  const plotRef = useRef<HTMLDivElement>(null);
  const columns = useMemo(
    () => buildColumns(frames, rainSamples ?? []),
    [frames, rainSamples],
  );
  const ticks = useMemo(() => buildTicks(frames.map((f) => f.ts)), [frames]);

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

  const minutes = Math.round(
    (Date.parse(current.ts) - Date.parse((frames[nowIndex] ?? current).ts)) /
      60_000,
  );
  const mm = columns[currentIndex].mm;
  const time = formatHm(current.ts);
  const valueText = [
    time,
    relativeTime(minutes),
    mm === null ? null : mm < 0.1 ? "droog" : `${formatMm(mm)} mm per uur`,
    KIND_LABEL[current.kind].toLowerCase(),
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div
      role="group"
      aria-label="Regenradar tijdlijn"
      className="wrap grid grid-cols-[auto_1fr] items-start gap-x-6 gap-y-3.5 border-t border-ink bg-bg py-3.5 lg:grid-cols-[204px_1fr_204px] lg:pb-6 lg:pt-[18px]"
    >
      <div className="flex items-center gap-3.5 lg:gap-4 lg:pt-2.5">
        <button
          type="button"
          onClick={onTogglePlay}
          aria-pressed={isPlaying}
          aria-label={isPlaying ? "Pauzeer" : "Speel af"}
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
            {KIND_LABEL[current.kind]}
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
          aria-label="Tijdkiezer voor de regenradar"
          aria-valuetext={valueText}
          className="pointer-events-none absolute inset-0 size-full opacity-0"
        />
      </div>

      <div className="justify-self-end lg:col-start-3 lg:justify-self-stretch lg:pt-1">
        {hint ? (
          <p className="hidden pt-6 text-sm text-muted lg:block">{hint}</p>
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
  return (
    <>
      <label className="relative flex h-11 items-center border border-ink lg:hidden">
        <span className="sr-only">Hoe ver vooruit</span>
        <select
          value={value}
          onChange={(e) =>
            onChange(Number(e.target.value) as ForecastHorizonHours)
          }
          className="h-full appearance-none bg-bg pl-3 pr-8 text-sm font-medium"
        >
          {FORECAST_HORIZON_HOURS.map((h) => (
            <option key={h} value={h}>
              {h} uur vooruit
            </option>
          ))}
        </select>
        <Icon
          name="ChevronDown"
          className="pointer-events-none absolute right-2.5 size-4"
        />
      </label>

      <fieldset className="hidden lg:block">
        <legend className="label mb-3 text-muted">Uren vooruit</legend>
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
                aria-label={`${h} uur vooruit`}
                className="sr-only"
              />
              {h}
            </label>
          ))}
        </div>
        <p className="label mt-3 text-muted">
          {value === 2 ? "Radar" : "Radar en weermodel"}, tot {formatHm(until)}
        </p>
      </fieldset>
    </>
  );
}
