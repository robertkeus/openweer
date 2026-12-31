/**
 * Eight days, and the chosen one hour by hour. Wide screens show the hours
 * under the strip; phones open them as a full-screen sheet.
 */

import { useRef, useState } from "react";
import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { daysTexts } from "~/i18n/texts/days";
import type {
  DailyForecast,
  ForecastResponse,
  HourlyForecastResponse,
} from "~/lib/api";
import {
  conditionLabel,
  dayDate,
  dayFacts,
  dayName,
  fmtTemp,
  hourOfSlot,
  rainSummary,
  slotsForDate,
  todayIso,
  wmoToCondition,
} from "~/lib/day";
import { useTimeZone } from "~/lib/time-zone";
import { HoursList, HoursTable } from "./Hours";
import { Icon, WeatherIcon } from "./icons";
import { Block, DayRain, SectionHead } from "./parts";
import { Sheet } from "./Sheet";

interface Props {
  forecast: ForecastResponse | null | undefined;
  hourly: HourlyForecastResponse | null | undefined;
  placeName: string;
  index?: string;
}

export function Days({ forecast, hourly, placeName, index = "01" }: Props) {
  const lang = useLanguage();
  const t = useTexts(daysTexts);
  const timeZone = useTimeZone();
  const [selected, setSelected] = useState(0);
  const sheetRef = useRef<HTMLDialogElement>(null);
  const day = forecast?.days[selected];
  const slots =
    day && hourly ? slotsForDate(hourly.hours, day.date, timeZone) : [];
  const nowHour =
    day?.date === todayIso(timeZone)
      ? hourOfSlot({ time: new Date().toISOString() }, timeZone)
      : null;

  return (
    <section
      id="dagen"
      aria-labelledby="dagen-kop"
      className="wrap pt-10 lg:pt-24"
    >
      <SectionHead
        id="dagen-kop"
        index={index}
        title={
          forecast && forecast.days.length >= 8
            ? t.title(8, placeName)
            : t.comingDays
        }
        aside="Open-Meteo"
      />
      {forecast === null ? (
        <p className="py-10 text-muted">{t.unavailable}</p>
      ) : !forecast || !day ? (
        <div className="grid gap-px pt-6 lg:grid-cols-8 lg:gap-6 lg:pt-12">
          {Array.from({ length: 8 }, (_, i) => (
            <Block key={i} className="h-[60px] lg:h-[190px]" />
          ))}
        </div>
      ) : (
        <>
          {hourly !== null ? (
            <p className="pt-3 text-sm text-muted">{t.chooseDay}</p>
          ) : null}
          <ul className="hidden grid-cols-8 gap-x-3 border-b border-ink pt-6 lg:grid xl:gap-x-6">
            {forecast.days.slice(0, 8).map((d, i) => (
              <li key={d.date}>
                <DayColumn
                  day={d}
                  selected={i === selected}
                  onSelect={() => setSelected(i)}
                />
              </li>
            ))}
          </ul>
          <ul className="pt-1 lg:hidden">
            {forecast.days.slice(0, 8).map((d, i) => (
              <li key={d.date} className="border-t border-line first:border-0">
                <DayRow
                  day={d}
                  onSelect={() => {
                    setSelected(i);
                    sheetRef.current?.showModal();
                  }}
                />
              </li>
            ))}
          </ul>

          <div
            className="hidden min-h-[290px] gap-6 pt-7 lg:grid min-[87.5rem]:grid-cols-[minmax(0,1fr)_318px]"
            aria-live="polite"
          >
            {slots.length ? (
              <HoursTable slots={slots} nowHour={nowHour} />
            ) : (
              <HoursMissing pending={hourly === undefined} />
            )}
            <Facts day={day} slots={slots} />
          </div>

          <Sheet
            ref={sheetRef}
            title={dayName(day, lang, timeZone)}
            aside={placeName}
          >
            <div className="flex items-center gap-4 py-4">
              <WeatherIcon
                kind={wmoToCondition(day.weather_code)}
                className="size-10"
              />
              <p className="display text-[56px]">
                {fmtTemp(day.temperature_max_c)}
              </p>
              <p className="text-sm">
                <span className="font-medium">
                  {conditionLabel(wmoToCondition(day.weather_code), lang)}
                </span>
                <span className="block text-muted">
                  {t.summary(
                    rainSummary(day, slots, lang),
                    fmtTemp(day.temperature_min_c),
                  )}
                </span>
              </p>
            </div>
            {slots.length ? (
              <HoursList slots={slots} nowHour={nowHour} />
            ) : (
              <HoursMissing pending={hourly === undefined} />
            )}
            <div className="py-6">
              <Facts day={day} slots={slots} />
            </div>
          </Sheet>
        </>
      )}
    </section>
  );
}

function DayColumn({
  day,
  selected,
  onSelect,
}: {
  day: DailyForecast;
  selected: boolean;
  onSelect: () => void;
}) {
  const lang = useLanguage();
  const timeZone = useTimeZone();
  const t = useTexts(daysTexts);
  const kind = wmoToCondition(day.weather_code);
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`group -mb-px block w-full cursor-pointer border-b-4 pb-6 text-left ${selected ? "border-ink" : "border-transparent hover:border-line"}`}
    >
      <span className="title block text-xl">
        {dayName(day, lang, timeZone)}
      </span>
      <span className="label block text-muted">
        {dayDate(day, lang, "long", timeZone)}
      </span>
      <WeatherIcon kind={kind} className="my-[18px] size-8" />
      <span className="sr-only">{conditionLabel(kind, lang)}</span>
      <span className="flex items-baseline gap-2.5">
        <span className="display text-[52px] tabular-nums">
          {fmtTemp(day.temperature_max_c)}
        </span>
        <span className="text-lg text-muted tabular-nums">
          <span className="sr-only">{t.lowest} </span>
          {fmtTemp(day.temperature_min_c)}
        </span>
      </span>
      <span className="mt-3.5 block">
        <DayRain
          mm={day.precipitation_sum_mm}
          chance={day.precipitation_probability_pct}
        />
      </span>
    </button>
  );
}

function DayRow({
  day,
  onSelect,
}: {
  day: DailyForecast;
  onSelect: () => void;
}) {
  const lang = useLanguage();
  const timeZone = useTimeZone();
  const t = useTexts(daysTexts);
  const kind = wmoToCondition(day.weather_code);
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-haspopup="dialog"
      className="flex min-h-[60px] w-full items-center text-left"
    >
      {/* "Donnerstag" and "ven. 1er janv." need more room than "donderdag". */}
      <span
        className={`grid shrink-0 gap-0.5 ${lang === "nl" ? "w-[88px]" : "w-[108px]"}`}
      >
        <span className="font-medium">{dayName(day, lang, timeZone)}</span>
        <time dateTime={day.date} className="label text-muted">
          {dayDate(day, lang, "short", timeZone)}
        </time>
      </span>
      <WeatherIcon kind={kind} className="size-6" />
      <span className="sr-only">{conditionLabel(kind, lang)}</span>
      <span className="flex-1 pl-2 sm:pl-5">
        <DayRain mm={day.precipitation_sum_mm} />
      </span>
      <span className="title w-11 text-right text-xl tabular-nums">
        {fmtTemp(day.temperature_max_c)}
      </span>
      <span className="w-9 text-right text-muted tabular-nums sm:w-11">
        <span className="sr-only">{t.lowest} </span>
        {fmtTemp(day.temperature_min_c)}
      </span>
    </button>
  );
}

function Facts({
  day,
  slots,
}: {
  day: DailyForecast;
  slots: Parameters<typeof dayFacts>[1];
}) {
  const lang = useLanguage();
  return (
    <dl className="grid grid-cols-2 content-start gap-x-4 gap-y-5 lg:gap-6 lg:max-[87.5rem]:grid-cols-4">
      {dayFacts(day, slots, lang).map((f) => (
        <div key={f.name} className="border-t border-line pt-1.5">
          <dt className="text-sm text-muted">{f.name}</dt>
          <dd className="title mt-1 text-2xl tabular-nums lg:text-[28px]">
            {f.value}
          </dd>
          <dd className="mt-1 text-[13px] text-muted">{f.note}</dd>
        </div>
      ))}
    </dl>
  );
}

function HoursMissing({ pending }: { pending: boolean }) {
  const t = useTexts(daysTexts);
  return pending ? (
    <Block className="h-[260px]" />
  ) : (
    <p className="flex items-center gap-3 self-start text-muted">
      <Icon name="Renew" className="size-4" />
      {t.hoursUnavailable}
    </p>
  );
}
