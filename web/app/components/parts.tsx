/** Small shared pieces of the design: labels, section heads, rows, rain squares. */

import type { Lang } from "~/i18n/languages";
import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { daysTexts } from "~/i18n/texts/days";
import { homeTexts } from "~/i18n/texts/home";
import { dayRainLevel, rainColorVar } from "~/lib/rain-scale";
import { formatDay, formatFixed, formatHm, formatPercent } from "~/lib/format";
import { DUTCH_TIME, type TimeZone } from "~/lib/time-zone";

/** A red (now) or ink (another moment) square with a line of mono type. */
export function MomentLabel({
  now = true,
  children,
}: {
  now?: boolean;
  children: React.ReactNode;
}) {
  return (
    <p className="label flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className={`size-2.5 flex-none ${now ? "bg-now" : "bg-ink"}`}
      />
      {children}
    </p>
  );
}

/** "Nu, dinsdag 20 juli 14:20" for the time the radar was measured. */
export function nowText(
  iso: string,
  lang: Lang,
  timeZone: TimeZone = DUTCH_TIME,
): string {
  return homeTexts[lang].nowAt(
    formatDay(new Date(iso), lang, timeZone),
    formatHm(iso, timeZone),
  );
}

/** Black rule, index, name and an aside: opens every numbered section. */
export function SectionHead({
  index,
  title,
  aside,
  id,
}: {
  index: string;
  title: string;
  aside?: React.ReactNode;
  id: string;
}) {
  return (
    <div className="flex gap-6 border-t border-ink pt-3.5">
      <span
        aria-hidden="true"
        className="label hidden w-[90px] flex-none lg:block"
      >
        {index}
      </span>
      <h2 id={id} className="label">
        {title}
      </h2>
      {aside ? (
        <p className="label ml-auto text-right text-muted">{aside}</p>
      ) : null}
    </div>
  );
}

/** Name and value on a hairline. Use inside a <dl>. */
export function Pair({ name, value }: { name: string; value: string }) {
  return (
    <div className="flex h-9 items-center justify-between border-t border-line text-sm">
      <dt className="text-muted">{name}</dt>
      <dd className="font-medium tabular-nums">{value}</dd>
    </div>
  );
}

export function RainSquare({ level }: { level: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block size-2.5 flex-none"
      style={{ background: rainColorVar(level) }}
    />
  );
}

/** "1,7 mm 90%" with its square, or "Droog". */
export function DayRain({
  mm,
  chance,
}: {
  mm: number | null;
  chance?: number | null;
}) {
  const lang = useLanguage();
  const t = useTexts(daysTexts);
  const level = dayRainLevel(mm);
  return (
    <span className="flex items-center gap-2 text-sm lg:max-xl:gap-1">
      <RainSquare level={level} />
      <span className={level === 0 ? "text-muted lg:text-ink" : ""}>
        {level === 0 || mm === null ? t.dry : `${formatFixed(mm, lang)} mm`}
      </span>
      {chance !== undefined && chance !== null && chance >= 10 ? (
        <span className="text-muted">
          {formatPercent(chance, lang)}
          <span className="sr-only"> {t.chanceOfRain}</span>
        </span>
      ) : null}
    </span>
  );
}

/** Flat block that holds the place of content while it loads. */
export function Block({ className }: { className: string }) {
  return <div className={`bg-rain-0 ${className}`} />;
}
