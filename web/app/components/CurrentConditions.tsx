import type { WeatherResponse } from "~/lib/api";
import { fmtTemp } from "~/lib/day";
import { formatHm, formatMm } from "~/lib/format";
import { WeatherIcon } from "./icons";
import { Block, Pair } from "./parts";

/** Station measurements for the place: temperature large, the rest as rows. */
export function CurrentConditions({
  weather,
  detailed = false,
}: {
  weather: WeatherResponse | null | undefined;
  /** Adds air pressure and the station's name. */
  detailed?: boolean;
}) {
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
        Voor deze plek zijn er nu geen metingen.
      </p>
    );
  }
  const { current: c, station } = weather;
  const rows: [string, string | null][] = [
    [
      "Wind",
      c.wind_speed_bft === null
        ? null
        : `${c.wind_direction_compass ?? ""} ${c.wind_speed_bft} Bft`.trim(),
    ],
    [
      "Luchtvochtigheid",
      c.humidity_pct === null ? null : `${Math.round(c.humidity_pct)}%`,
    ],
    [
      "Regen, laatste 24 uur",
      c.rainfall_24h_mm === null ? null : `${formatMm(c.rainfall_24h_mm)} mm`,
    ],
    [
      "Luchtdruk",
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
          <span className="font-medium">{c.condition_label}</span>
          {c.feels_like_c !== null ? (
            <span className="block text-muted">
              Voelt als {fmtTemp(c.feels_like_c)}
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
          {station.network === "dwd" ? "DWD" : "KNMI"}-station {station.name},{" "}
          {formatHm(c.observed_at)}
        </p>
      ) : null}
    </div>
  );
}
