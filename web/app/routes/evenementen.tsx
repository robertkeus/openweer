import { useState } from "react";
import type { Route } from "./+types/evenementen";
import { daysUntil, EventList } from "~/components/EventList";
import { Icon } from "~/components/icons";
import { JsonLd } from "~/components/JsonLd";
import { SiteFooter } from "~/components/SiteFooter";
import { SiteHeader } from "~/components/SiteHeader";
import type { Lang } from "~/i18n/languages";
import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { countryOf, langOfPage, siteOf } from "~/i18n/site";
import { useCountry } from "~/i18n/SiteContext";
import { eventsTexts } from "~/i18n/texts/events";
import { placeTexts } from "~/i18n/texts/place";
import {
  api,
  type EventCountry,
  type ForecastResponse,
  type WeatherEvent,
} from "~/lib/api";
import { eventUrl } from "~/lib/event-seo";
import { pageMeta, siteNodes } from "~/lib/seo";
import { todayIso } from "~/lib/day";

export function meta({ data: loaderData, location, matches }: Route.MetaArgs) {
  const lang = langOfPage({ location, matches });
  const site = loaderData?.site ?? "copy";
  const country = countryOf(site, lang);
  return pageMeta({
    title: eventsTexts[lang].title(country),
    description: eventsTexts[lang].description(country),
    path: "/evenementen",
    lang,
    site,
  });
}

/** The forecast reaches this far; later events show how long it still takes. */
const FORECAST_DAYS = 8;

const COUNTRIES: readonly EventCountry[] = ["nl", "gb", "be", "de"];

export async function loader({ request }: Route.LoaderArgs) {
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
  return {
    site: siteOf(new URL(request.url).hostname),
    // The texts are for the event's own page; here they would only weigh.
    events: events.map((e) => ({
      ...e,
      description_nl: null,
      faq: [],
      translations: {},
      history: null,
    })),
    today,
    forecasts: Object.fromEntries(forecasts),
  };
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
  const { site, events, today, forecasts } = loaderData;
  const lang = useLanguage();
  const t = useTexts(eventsTexts);
  const countries = useTexts(placeTexts).country;
  const home = useCountry();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const active = FILTERS.find((f) => f.id === filter) ?? FILTERS[0];
  const shown = events.filter(active.match);
  const inCountry = (country: EventCountry) =>
    shown.filter((e) => e.country === country);
  const abroad = COUNTRIES.filter(
    (country) => country !== home && inCountry(country).length > 0,
  );

  return (
    <>
      <SiteHeader active="evenementen" />
      <main className="wrap pb-12 lg:pb-[120px]">
        <JsonLd nodes={[...siteNodes(lang, site), itemList(events, lang)]} />
        <div className="grid gap-[18px] pb-9 pt-6 lg:grid-cols-[1fr_340px] xl:grid-cols-[1fr_432px] lg:items-end lg:gap-6 lg:pb-20 lg:pt-[72px]">
          <h1 className="display text-[min(56px,14vw)] lg:text-[min(132px,9.2vw)] lg:leading-[0.96]">
            {t.heading[0]}
            <br />
            {t.heading[1]}
          </h1>
          <div className="grid justify-items-start gap-[18px] lg:gap-6 lg:pb-3.5">
            <p>{t.intro(home)}</p>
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

        {inCountry(home).length === 0 ? (
          <p className="border-t border-ink pt-6 text-muted">{t.empty}</p>
        ) : null}
        <EventList
          events={inCountry(home)}
          forecasts={forecasts}
          today={today}
        />
        {abroad.map((country) => (
          <details
            key={country}
            className="group/country mt-7 border-t border-ink lg:mt-14"
          >
            <summary className="title flex h-[68px] cursor-pointer list-none items-center justify-between text-[22px] hover:underline lg:h-[84px] xl:text-[28px] [&::-webkit-details-marker]:hidden">
              {countries[country]}
              <Icon
                name="ChevronDown"
                className="size-5 group-open/country:rotate-180"
              />
            </summary>
            <EventList
              events={inCountry(country)}
              forecasts={forecasts}
              today={today}
            />
          </details>
        ))}
        <p className="label pt-10 text-muted lg:pt-14">{t.credit}</p>
      </main>
      <SiteFooter />
    </>
  );
}

function itemList(events: WeatherEvent[], lang: Lang): object {
  return {
    "@type": "ItemList",
    itemListElement: events.map((event, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: event.name,
      url: eventUrl(event, lang),
    })),
  };
}
