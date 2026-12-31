import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { daysTexts } from "~/i18n/texts/days";
import { eventsTexts } from "~/i18n/texts/events";
import type { ForecastResponse, WeatherEvent } from "~/lib/api";
import { conditionLabel, fmtTemp, wmoToCondition } from "~/lib/day";
import { WeatherIcon } from "./icons";

/** The weather column of the events list: now, a forecast, or days to go. */
export function EventWeather({
  event,
  forecast,
  daysUntil,
}: {
  event: WeatherEvent;
  forecast: ForecastResponse | null;
  daysUntil: number;
}) {
  const lang = useLanguage();
  const t = useTexts(eventsTexts);
  const days = forecast?.days.filter(
    (d) =>
      d.date >= event.start_date &&
      d.date <= event.end_date &&
      d.temperature_max_c !== null,
  );
  if (!days?.length) {
    return (
      <span className="text-sm text-muted">
        {daysUntil <= 0
          ? t.ongoing
          : daysUntil === 1
            ? daysTexts[lang].tomorrow
            : t.inDays(daysUntil)}
      </span>
    );
  }
  const highs = days.map((d) => d.temperature_max_c ?? 0);
  const [low, high] = [Math.min(...highs), Math.max(...highs)];
  // The wettest day decides what to pack for.
  const wettest = days.reduce((a, b) =>
    (b.precipitation_sum_mm ?? 0) > (a.precipitation_sum_mm ?? 0) ? b : a,
  );
  const kind = wmoToCondition(wettest.weather_code);
  return (
    <span className="flex items-center gap-2.5 text-sm font-medium">
      {daysUntil <= 0 ? (
        <span aria-hidden="true" className="size-2.5 bg-now" />
      ) : null}
      <WeatherIcon kind={kind} className="size-[22px]" />
      <span className="sr-only">{conditionLabel(kind, lang)}, </span>
      {Math.round(low) === Math.round(high)
        ? fmtTemp(low)
        : t.highs(fmtTemp(low), fmtTemp(high))}
      {daysUntil <= 0 ? t.alsoOngoing : ""}
    </span>
  );
}
