/** One day hour by hour: a table on wide screens, one row per hour on phones. */

import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { daysTexts } from "~/i18n/texts/days";
import type { HourlySlot } from "~/lib/api";
import { conditionLabel, fmtTemp, hourOfSlot, wmoToCondition } from "~/lib/day";
import { formatMm, formatPercent } from "~/lib/format";
import { rainColorVar, rainLevel } from "~/lib/rain-scale";
import { useTimeZone } from "~/lib/time-zone";
import { WeatherIcon } from "./icons";

interface Props {
  slots: readonly HourlySlot[];
  /** Hour of day it is now, when the day is today; earlier hours are muted. */
  nowHour: number | null;
}

const pad = (hour: number) => String(hour).padStart(2, "0");
const isWet = (s: HourlySlot) => (s.precipitation_mm ?? 0) >= 0.1;

export function HoursTable({ slots, nowHour }: Props) {
  const lang = useLanguage();
  const timeZone = useTimeZone();
  const t = useTexts(daysTexts);
  const tone = (s: HourlySlot) =>
    nowHour !== null && hourOfSlot(s, timeZone) < nowHour ? "text-muted" : "";
  return (
    <table className="w-full table-fixed border-collapse text-center text-sm">
      <caption className="sr-only">{t.perHour}</caption>
      <colgroup>
        <col className="w-[84px]" />
      </colgroup>
      <thead>
        <tr className="border-b border-line">
          <RowHead className="pb-2">{t.rows.time}</RowHead>
          {slots.map((s) => {
            const hour = hourOfSlot(s, timeZone);
            return (
              <th
                key={s.time}
                scope="col"
                className={`label pb-2 text-[13px] font-normal ${tone(s)}`}
              >
                {hour === nowHour ? (
                  <span
                    aria-label={t.nowHour(pad(hour))}
                    className="bg-now px-1.5 py-1 font-medium text-on-now"
                  >
                    {pad(hour)}
                  </span>
                ) : (
                  pad(hour)
                )}
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        <tr>
          <RowHead className="pt-3.5">{t.rows.sky}</RowHead>
          {slots.map((s) => {
            const kind = wmoToCondition(s.weather_code);
            return (
              <td key={s.time} className={`pt-3.5 ${tone(s)}`}>
                <WeatherIcon kind={kind} className="mx-auto size-5" />
                <span className="sr-only">{conditionLabel(kind, lang)}</span>
              </td>
            );
          })}
        </tr>
        <tr>
          <RowHead className="pt-2">{t.rows.temp}</RowHead>
          {slots.map((s) => (
            <td
              key={s.time}
              className={`pt-2 font-medium tabular-nums ${tone(s)}`}
            >
              {fmtTemp(s.temperature_c)}
            </td>
          ))}
        </tr>
        <tr className="border-b border-line align-bottom">
          <RowHead className="pb-2">{t.rows.rain}</RowHead>
          {slots.map((s) => (
            <td key={s.time} className="h-[118px] px-px pb-2">
              {isWet(s) ? (
                <>
                  <span className="text-[13px] font-medium tabular-nums">
                    {formatMm(s.precipitation_mm ?? 0, lang)}
                  </span>
                  <RainStack level={rainLevel(s.precipitation_mm ?? 0)} />
                </>
              ) : (
                <>
                  <span className="sr-only">{t.dry}</span>
                  <span className="block h-[2px] bg-rain-0" />
                </>
              )}
            </td>
          ))}
        </tr>
        <tr>
          <RowHead className="pt-2.5">{t.rows.chance}</RowHead>
          {slots.map((s) => (
            <td key={s.time} className="label pt-2.5 text-[13px]">
              {(s.precipitation_probability_pct ?? 0) >= 10
                ? formatPercent(s.precipitation_probability_pct ?? 0, lang)
                : ""}
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}

function RowHead({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) {
  return (
    <th
      scope="row"
      className={`label text-left text-[13px] font-normal text-muted ${className}`}
    >
      {children}
    </th>
  );
}

function RainStack({ level }: { level: number }) {
  return (
    <span aria-hidden="true" className="grid gap-[2px]">
      {Array.from({ length: level }, (_, i) => (
        <i
          key={i}
          className="h-3"
          style={{ background: rainColorVar(level - i) }}
        />
      ))}
    </span>
  );
}

export function HoursList({ slots, nowHour }: Props) {
  const lang = useLanguage();
  const timeZone = useTimeZone();
  const t = useTexts(daysTexts);
  const upcoming =
    nowHour === null
      ? slots
      : slots.filter((s) => hourOfSlot(s, timeZone) >= nowHour);
  return (
    <ol className="border-b border-ink">
      {upcoming.map((s) => {
        const hour = hourOfSlot(s, timeZone);
        const kind = wmoToCondition(s.weather_code);
        return (
          <li
            key={s.time}
            className="flex h-[42px] items-center border-t border-line"
          >
            <span className="w-[66px]">
              <span
                className={`label text-[13px] ${hour === nowHour ? "bg-now px-1.5 py-1 font-medium text-on-now" : ""}`}
              >
                {pad(hour)}:00
              </span>
            </span>
            <WeatherIcon kind={kind} className="size-5" />
            <span className="sr-only">{conditionLabel(kind, lang)}</span>
            <span className="w-14 text-right font-medium tabular-nums">
              {fmtTemp(s.temperature_c)}
            </span>
            <span
              aria-hidden="true"
              className="flex min-w-0 flex-1 gap-[2px] px-2 sm:pl-7"
            >
              {isWet(s) ? (
                Array.from(
                  { length: rainLevel(s.precipitation_mm ?? 0) },
                  (_, i) => (
                    <i
                      key={i}
                      className="h-3 w-[18px]"
                      style={{ background: rainColorVar(i + 1) }}
                    />
                  ),
                )
              ) : (
                <i className="h-[2px] w-[18px] bg-rain-0" />
              )}
            </span>
            <span
              className={`shrink-0 whitespace-nowrap text-sm tabular-nums ${isWet(s) ? "" : "text-muted"}`}
            >
              {isWet(s)
                ? `${formatMm(s.precipitation_mm ?? 0, lang)} mm`
                : t.dry}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
