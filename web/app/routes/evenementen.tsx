import { useMemo, useState } from "react";
import type { Route } from "./+types/evenementen";
import { EventWeather } from "~/components/EventWeather";
import { Icon } from "~/components/icons";
import { JsonLd } from "~/components/JsonLd";
import { SiteFooter } from "~/components/SiteFooter";
import { SiteHeader } from "~/components/SiteHeader";
import { type Lang, markDutch } from "~/i18n/languages";
import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { Link } from "~/i18n/Link";
import { langOf } from "~/i18n/paths";
import { pageUrl } from "~/i18n/site";
import { eventsTexts } from "~/i18n/texts/events";
import { api, type ForecastResponse, type WeatherEvent } from "~/lib/api";
import { formatEventRange } from "~/lib/event-seo";
import { formatDate } from "~/lib/format";
import { pageMeta, siteNodes } from "~/lib/seo";
import { todayIso } from "~/lib/day";

export function meta({ location }: Route.MetaArgs) {
  const lang = langOf(location.pathname);
  const { title, description } = eventsTexts[lang];
  return pageMeta({ title, description, path: "/evenementen", lang });
}

/** The forecast reaches this far; later events show how long it still takes. */
const FORECAST_DAYS = 8;

export async function loader() {
  const { events } = await api.events().catch(() => ({ events: [] }));
  const today = todayIso();
  const soon = events.filter((e) => daysUntil(e, today) < FORECAST_DAYS);
  const forecasts = await Promise.all(
    soon.map(
      async (e): Promise<[string, ForecastResponse | null]> => [
        e.slug,
        await api.forecast(e.lat, e.lon).catch(() => null),
      ],
    ),
  );
  return { events, today, forecasts: Object.fromEntries(forecasts) };
}

const FILTERS = [
  { id: "all", match: () => true },
  {
    id: "festivals",
    match: (e: WeatherEvent) => e.kind === "festival" || e.kind === "cultural",
  },
  {
    id: "sport",
    match: (e: WeatherEvent) => e.kind === "sport",
  },
  {
    id: "holidays",
    match: (e: WeatherEvent) => e.kind === "national",
  },
] as const;

export default function Evenementen({ loaderData }: Route.ComponentProps) {
  const { events, today, forecasts } = loaderData;
  const lang = useLanguage();
  const t = useTexts(eventsTexts);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const months = useMemo(() => {
    const active = FILTERS.find((f) => f.id === filter) ?? FILTERS[0];
    return groupByMonth(events.filter(active.match), lang);
  }, [events, filter, lang]);

  return (
    <>
      <SiteHeader active="evenementen" />
      <main className="wrap pb-12 lg:pb-[120px]">
        <JsonLd nodes={[...siteNodes(lang), itemList(events, lang)]} />
        <div className="grid gap-[18px] pb-9 pt-6 lg:grid-cols-[1fr_340px] xl:grid-cols-[1fr_432px] lg:items-end lg:gap-6 lg:pb-20 lg:pt-[72px]">
          <h1 className="display text-[min(56px,14vw)] lg:text-[min(132px,9.2vw)] lg:leading-[0.96]">
            {t.heading[0]}
            <br />
            {t.heading[1]}
          </h1>
          <div className="grid justify-items-start gap-[18px] lg:gap-6 lg:pb-3.5">
            <p>{t.intro}</p>
            <fieldset className="flex border border-ink">
              <legend className="sr-only">{t.show}</legend>
              {FILTERS.map((f) => (
                <label
                  key={f.id}
                  className="flex h-[46px] cursor-pointer items-center px-2.5 text-sm font-medium sm:px-3 xl:px-5 has-[:checked]:bg-ink has-[:checked]:text-on-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
                >
                  <input
                    type="radio"
                    name="soort"
                    className="sr-only"
                    checked={filter === f.id}
                    onChange={() => setFilter(f.id)}
                  />
                  {t.filters[f.id]}
                </label>
              ))}
            </fieldset>
          </div>
        </div>

        {months.length === 0 ? (
          <p className="border-t border-ink pt-6 text-muted">{t.empty}</p>
        ) : null}
        <div className="grid gap-7 lg:gap-14">
          {months.map(([month, monthEvents]) => (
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
                        {...markDutch(lang)}
                        className="title text-[22px] group-hover:underline xl:text-[28px]"
                      >
                        {event.name}
                      </span>
                      <span className="text-sm text-muted tabular-nums lg:text-ink">
                        {formatEventRange(
                          event.start_date,
                          event.end_date,
                          lang,
                        )}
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
        <p className="label pt-10 text-muted lg:pt-14">{t.credit}</p>
      </main>
      <SiteFooter />
    </>
  );
}

function daysUntil(event: WeatherEvent, today: string): number {
  return Math.round(
    (Date.parse(event.start_date) - Date.parse(today)) / 86_400_000,
  );
}

/** [["juli 2026", [...]], ...] in chronological order. */
function groupByMonth(
  events: WeatherEvent[],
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

function itemList(events: WeatherEvent[], lang: Lang): object {
  return {
    "@type": "ItemList",
    itemListElement: events.map((event, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: event.name,
      url: pageUrl(lang, `/evenement/${event.slug}`),
    })),
  };
}
