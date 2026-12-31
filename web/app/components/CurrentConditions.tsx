import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { daysTexts } from "~/i18n/texts/days";
import type { WeatherResponse } from "~/lib/api";
import { conditionLabel, fmtTemp, translateCompass } from "~/lib/day";
import { formatHm, formatMm, formatPercent } from "~/lib/format";
import { useTimeZone } from "~/lib/time-zone";
import { WeatherIcon } from "./icons";
import { Block, Pair } from "./parts";

const NETWORK = { knmi: "KNMI", dwd: "DWD", metoffice: "Met Office" } as const;

/** Station measurements for the place: temperature large, the rest as rows. */
export function CurrentConditions({
  weather,
  detailed = false,
}: {
  weather: WeatherResponse | null | undefined;
  /** Adds air pressure and the station's name. */
  detailed?: boolean;
}) {
  const lang = useLanguage();
  const timeZone = useTimeZone();
  const t = useTexts(daysTexts);
  if (weather === undefined) {
    return (
      <div className="border-t border-ink">
        <div className="flex h-[92px] items-center gap-4">
          <Block className="size-11" />
          <Block className="h-11 w-20" />
          <Block className="h-10 w-24" />
        </div>
      </div>
    );
  }
  if (weather === null) {
    return (
      <p className="border-t border-ink py-6 text-sm text-muted">
        {t.noMeasurements}
      </p>
    );
  }
  const { current: c, station } = weather;
  const rows: [string, string | null][] = [
    [
      t.wind,
      c.wind_speed_bft === null
        ? null
        : `${translateCompass(c.wind_direction_compass ?? "", lang)} ${c.wind_speed_bft} Bft`.trim(),
    ],
    [
      t.airHumidity,
      c.humidity_pct === null
        ? null
        : formatPercent(Math.round(c.humidity_pct), lang),
    ],
    [
      t.rainLast24h,
      c.rainfall_24h_mm === null
        ? null
        : `${formatMm(c.rainfall_24h_mm, lang)} mm`,
    ],
    [
      t.pressure,
      c.pressure_hpa === null || !detailed
        ? null
        : `${Math.round(c.pressure_hpa)} hPa`,
    ],
  ];
  return (
    <div className="border-t border-ink">
      <div className="flex h-[92px] items-center gap-4">
        <WeatherIcon kind={c.condition} className="size-11" />
        <p className="display text-[56px]">{fmtTemp(c.temperature_c)}</p>
        <p className="text-sm leading-normal">
          <span className="font-medium">
            {c.condition === "unknown"
              ? t.conditionUnknown
              : conditionLabel(c.condition, lang)}
          </span>
          {c.feels_like_c !== null ? (
            <span className="block text-muted">
              {t.feelsLike(fmtTemp(c.feels_like_c))}
            </span>
          ) : null}
        </p>
      </div>
      <dl>
        {rows.map(([name, value]) =>
          value ? <Pair key={name} name={name} value={value} /> : null,
        )}
      </dl>
      {detailed ? (
        <p className="label pt-3 text-muted">
          {t.station(NETWORK[station.network ?? "knmi"], station.name)},{" "}
          {formatHm(c.observed_at, timeZone)}
        </p>
      ) : null}
    </div>
  );
}
