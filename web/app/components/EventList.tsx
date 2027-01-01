import { markLang, type Lang } from "~/i18n/languages";
import { useLanguage } from "~/i18n/LanguageContext";
import { Link } from "~/i18n/Link";
import type { ForecastResponse, WeatherEvent } from "~/lib/api";
import { formatEventRange } from "~/lib/event-seo";
import { formatDate } from "~/lib/format";
import { EventWeather } from "./EventWeather";
import { Icon } from "./icons";

/** Events under the month they start in, each with its weather. */
export function EventList({
  events,
  forecasts,
  today,
}: {
  events: readonly WeatherEvent[];
  forecasts: Readonly<Record<string, ForecastResponse | null>>;
  today: string;
}) {
  const lang = useLanguage();
  return (
    <div className="grid gap-7 lg:gap-14">
      {groupByMonth(events, lang).map(([month, monthEvents]) => (
        <section
          key={month}
          aria-label={month}
          className="lg:grid lg:grid-cols-[90px_minmax(0,1fr)] lg:gap-6"
        >
          <h2 className="label pb-2 first-letter:uppercase lg:border-t lg:border-ink lg:pt-3.5">
            {month}
          </h2>
          <ul className="border-t border-ink">
            {monthEvents.map((event) => (
              <li
                key={event.slug}
                className="border-t border-line first:border-0"
              >
                <Link
                  to={`/evenement/${event.slug}`}
                  className="group grid gap-1 py-3.5 lg:min-h-[75px] lg:grid-cols-[minmax(0,1fr)_130px_130px_130px_20px] xl:grid-cols-[432px_204px_204px_1fr_20px] lg:items-center lg:gap-6 lg:py-2"
                >
                  <span
                    {...markLang(lang, event.name_lang)}
                    className="title text-[22px] group-hover:underline xl:text-[28px]"
                  >
                    {event.name}
                  </span>
                  <span className="text-sm text-muted tabular-nums lg:text-ink">
                    {formatEventRange(event.start_date, event.end_date, lang)}
                    <span className="lg:hidden">
                      {event.municipality ? `, ${event.municipality}` : ""}
                    </span>
                  </span>
                  <span className="hidden text-sm lg:block">
                    {event.municipality}
                  </span>
                  <EventWeather
                    event={event}
                    forecast={forecasts[event.slug] ?? null}
                    daysUntil={daysUntil(event, today)}
                  />
                  <Icon
                    name="ArrowRight"
                    className="hidden size-5 transition-transform duration-150 group-hover:translate-x-1 lg:block"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function daysUntil(event: WeatherEvent, today: string): number {
  return Math.round(
    (Date.parse(event.start_date) - Date.parse(today)) / 86_400_000,
  );
}

/** [["juli 2026", [...]], ...] in chronological order. */
function groupByMonth(
  events: readonly WeatherEvent[],
  lang: Lang,
): [string, WeatherEvent[]][] {
  const groups = new Map<string, WeatherEvent[]>();
  for (const event of events) {
    const label = formatDate(new Date(`${event.start_date}T12:00:00`), lang, {
      month: "long",
      year: "numeric",
    });
    const list = groups.get(label) ?? [];
    list.push(event);
    groups.set(label, list);
  }
  return [...groups.entries()];
}
