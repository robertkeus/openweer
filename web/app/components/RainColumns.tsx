/**
 * The rain chart. Every column is one moment; it stacks one square cell per
 * rain class reached, so height and colour say the same thing and the axis is
 * the legend. Purely visual: the slider around it carries the accessible text.
 */

import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { radarTexts } from "~/i18n/texts/radar";
import { rainBoundLabel, rainColorVar } from "~/lib/rain-scale";
import type { Column, Tick } from "./timeline-model";

interface Props {
  columns: readonly Column[];
  ticks: readonly Tick[];
  /** Column the present moment starts at. */
  nowIndex: number;
  /** Column under the cursor; omit for a static chart. */
  cursorIndex?: number;
  cursorLabel?: string;
  showSpans?: boolean;
}

const LEVELS = [6, 5, 4, 3, 2, 1] as const;

export function RainColumns({
  columns,
  ticks,
  nowIndex,
  cursorIndex,
  cursorLabel,
  showSpans = true,
}: Props) {
  const lang = useLanguage();
  const t = useTexts(radarTexts);
  const count = columns.length;
  const left = (index: number) => `${(index / count) * 100}%`;
  const scrubbing = cursorIndex !== undefined && cursorIndex !== nowIndex;
  const modelIndex = columns.findIndex((c) => c.kind === "hourly");

  return (
    <div aria-hidden="true" className="relative select-none pl-7 lg:pl-11">
      <div className="label relative h-[26px] text-muted">
        <span className="absolute -left-11 top-1 hidden w-[34px] text-right lg:block">
          {t.perHour}
        </span>
        {showSpans && nowIndex / count > 0.18 ? (
          <span
            className="absolute top-1 -translate-x-full pr-2"
            style={{ left: left(nowIndex) }}
          >
            {t.measured}
          </span>
        ) : null}
        {showSpans && !scrubbing ? (
          <span
            className="absolute top-1"
            // Clear of the "now" flag, which is wider in other languages.
            style={{
              left: left(nowIndex),
              paddingLeft: `max(3rem, ${t.now.length}ch + 1.5rem)`,
            }}
          >
            {t.expected}
          </span>
        ) : null}
        {modelIndex > nowIndex + 12 ? (
          <span
            className="absolute top-1 hidden border-l border-line pl-2 lg:block"
            style={{ left: left(modelIndex) }}
          >
            {t.model}
          </span>
        ) : null}
      </div>

      <div className="relative">
        <div className="absolute inset-y-0 -left-[34px] w-[28px] lg:-left-11 lg:w-[34px]">
          {LEVELS.map((level) => (
            <span
              key={level}
              className={`label flex h-[11px] items-center justify-end text-muted lg:h-[15px] ${level % 2 === 0 ? "invisible lg:visible" : ""}`}
            >
              {rainBoundLabel(level, lang)}
            </span>
          ))}
        </div>
        <div className="flex gap-[2px] bg-[linear-gradient(var(--color-line),var(--color-line)),linear-gradient(var(--color-line),var(--color-line))] bg-[length:100%_1px] bg-[position:0_33.3%,0_66.6%] bg-no-repeat">
          {columns.map((c) => (
            <span
              key={c.key}
              data-testid="rain-column"
              data-level={c.mm === null ? "none" : c.level}
              className="flex h-[66px] flex-1 flex-col justify-end gap-[2px] lg:h-[90px]"
            >
              {c.level === 0 ? (
                <i className={`h-[2px] ${c.mm === null ? "" : "bg-rain-0"}`} />
              ) : (
                LEVELS.slice(6 - c.level).map((level) => (
                  <i
                    key={level}
                    className="h-[9px] lg:h-[13px]"
                    style={{ background: rainColorVar(level) }}
                  />
                ))
              )}
            </span>
          ))}
        </div>
        <span
          className="absolute -bottom-1 -top-[26px] w-[2px] -translate-x-[3px] bg-now"
          style={{ left: left(nowIndex) }}
        />
        {scrubbing ? (
          <span
            className="absolute -bottom-1 -top-[26px] flex w-0 justify-center"
            style={{ left: left(cursorIndex + 0.5) }}
          >
            <i className="h-full w-[2px] flex-none bg-ink" />
            <b className="label absolute top-0 bg-ink px-2 py-[3px] font-medium text-on-ink">
              {cursorLabel}
            </b>
          </span>
        ) : (
          <b
            className="label absolute -top-[26px] -translate-x-[3px] bg-now px-2 py-[3px] font-medium text-on-now"
            style={{ left: left(nowIndex) }}
          >
            {t.now.charAt(0).toUpperCase() + t.now.slice(1)}
          </b>
        )}
      </div>

      <div className="label relative mt-1.5 h-4 text-muted">
        {ticks.map((t) => (
          <span
            key={t.index}
            className="absolute -translate-x-1/2"
            style={{ left: left(t.index + 0.5) }}
          >
            {t.label}
          </span>
        ))}
      </div>
    </div>
  );
}
