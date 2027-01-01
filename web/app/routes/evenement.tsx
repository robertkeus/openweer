import { data } from "react-router";
import type { Route } from "./+types/evenement";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { EventAbout } from "~/components/EventAbout";
import { EventPastWeather } from "~/components/EventPastWeather";
import { EventRadarPanel } from "~/components/EventRadarPanel";
import { WeatherIcon } from "~/components/icons";
import { JsonLd } from "~/components/JsonLd";
import { DayRain, MomentLabel, nowText, SectionHead } from "~/components/parts";
import { SiteFooter } from "~/components/SiteFooter";
import { SiteHeader } from "~/components/SiteHeader";
import { markLang } from "~/i18n/languages";
import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { langOfPage } from "~/i18n/site";
import { daysTexts } from "~/i18n/texts/days";
import { eventsTexts } from "~/i18n/texts/events";
import { answerNow, nowcastOf } from "~/lib/answer";
import { api, ApiError, type DailyForecast } from "~/lib/api";
import {
  conditionLabel,
  dayName,
  fmtTemp,
  monthDayOf,
  todayIso,
  weekdayOf,
  wmoToCondition,
} from "~/lib/day";
import {
  eventCrumbs,
  eventMeta,
  eventNodes,
  formatEventDates,
} from "~/lib/event-seo";
import { TimeZoneContext, timeZoneOf, useTimeZone } from "~/lib/time-zone";

export function meta({ data: loaderData, location, matches }: Route.MetaArgs) {
  const lang = langOfPage({ location, matches });
  if (!loaderData) return [{ title: eventsTexts[lang].missing }];
  return eventMeta(loaderData.event, lang);
}

export async function loader({ params }: Route.LoaderArgs) {
  const event = await api.event(params.slug).catch((err) => {
    if (err instanceof ApiError && err.status < 500) return null;
    throw err;
  });
  if (!event) {
    throw data("Evenement onbekend", { status: 404 });
  }

  const [frames, rain, forecast] = await Promise.allSettled([
    api.frames(),
    api.rain(event.lat, event.lon),
    api.forecast(event.lat, event.lon),
  ]);

  return {
    event,
    frames:
      frames.status === "fulfilled"
        ? frames.value
        : { frames: [], generated_at: "" },
    rain: rain.status === "fulfilled" ? rain.value : null,
    forecast: forecast.status === "fulfilled" ? forecast.value : null,
  };
}

export default function Evenement({ loaderData }: Route.ComponentProps) {
  const { event, frames, rain, forecast } = loaderData;
  const lang = useLanguage();
  const t = useTexts(eventsTexts);
  const eventDays =
    forecast?.days.filter(
      (d) => d.date >= event.start_date && d.date <= event.end_date,
    ) ?? [];
  const samples = nowcastOf(rain?.samples ?? []);
  const timeZone = timeZoneOf(event);
  const answer = answerNow(samples, lang, timeZone);
  const facts = [
    t.kind[event.kind],
    formatEventDates(event.start_date, event.end_date, lang),
    // A national day is everywhere; its place only says where the radar looks.
    ...(event.kind === "national"
      ? []
      : [event.venue_name, event.municipality]),
  ].filter(Boolean);

  return (
    <TimeZoneContext value={timeZone}>
      <SiteHeader active="evenementen" />
      <main className="pb-12 lg:pb-[120px]">
        <JsonLd nodes={eventNodes(event, lang)} />
        <div className="wrap pt-5 lg:pt-10">
          <Breadcrumbs crumbs={eventCrumbs(event, lang)} />
        </div>
        <div className="wrap grid gap-6 pb-6 pt-5 lg:grid-cols-[1fr_432px] lg:items-end lg:pb-16 lg:pt-10">
          <div className="grid gap-3 lg:gap-6">
            <p className="label">{facts.join(", ")}</p>
            <h1
              {...markLang(lang, event.name_lang)}
              className="display text-balance text-[clamp(2.8rem,14vw,56px)] [overflow-wrap:anywhere] lg:text-[clamp(72px,9vw,132px)] lg:leading-[0.96]"
            >
              {event.name}
            </h1>
          </div>
          {answer ? (
            <div className="grid gap-2 border-t border-ink pt-4 lg:gap-3.5 lg:pb-3.5">
              <MomentLabel>
                {nowText(samples[0].valid_at, lang, timeZone)}
              </MomentLabel>
              <p className="display text-[36px] lg:text-[48px]">
                {answer.headline.join(" ")}
              </p>
              <p className="text-sm lg:text-base">{answer.detail}</p>
            </div>
          ) : null}
        </div>

        <EventRadarPanel
          initialFrames={frames}
          place={{
            name: event.venue_name ?? event.municipality ?? event.name,
            lat: event.lat,
            lon: event.lon,
          }}
          rain={rain}
        />

        <section aria-labelledby="verwachting" className="wrap pt-10 lg:pt-24">
          <SectionHead
            id="verwachting"
            index="01"
            title={t.forecast}
            aside="Open-Meteo"
          />
          {eventDays.length > 0 ? (
            <ul className="grid gap-x-6 pt-3 lg:grid-cols-4 lg:gap-y-14 lg:pt-12">
              {eventDays.map((day) => (
                <EventDay key={day.date} day={day} />
              ))}
            </ul>
          ) : (
            <p className="max-w-[60ch] pt-6 lg:pt-12">
              {t.tooEarly.before}
              <span {...markLang(lang, event.name_lang)}>{event.name}</span>
              {t.tooEarly.after}
            </p>
          )}
        </section>

        <EventPastWeather event={event} index="02" />

        <EventAbout event={event} index={event.history ? "03" : "02"} />
      </main>
      <SiteFooter />
    </TimeZoneContext>
  );
}

function EventDay({ day }: { day: DailyForecast }) {
  const kind = wmoToCondition(day.weather_code);
  const timeZone = useTimeZone();
  const today = day.date === todayIso(timeZone);
  const lang = useLanguage();
  return (
    <li
      className={`flex items-center justify-between border-t border-line py-4 first:border-0 lg:block lg:border-t lg:border-ink lg:py-0 lg:pt-4 lg:first:border-t ${today ? "lg:shadow-[0_-3px_0_var(--color-ink)]" : ""}`}
    >
      <div className="flex-1 lg:flex lg:justify-between">
        <div>
          <h3 className="title text-xl lg:text-[28px]">
            {today ? dayName(day, lang, timeZone) : weekdayOf(day.date, lang)}
          </h3>
          <p className="label text-muted">{monthDayOf(day.date, lang)}</p>
        </div>
        <WeatherIcon kind={kind} className="hidden size-9 lg:block" />
      </div>
      <div className="flex-1 lg:hidden">
        <WeatherIcon kind={kind} className="mb-1.5 size-6" />
        <DayRain mm={day.precipitation_sum_mm} />
      </div>
      <span className="sr-only">{conditionLabel(kind, lang)}</span>
      <p className="flex items-baseline gap-3.5 lg:pt-9">
        <span className="display text-[52px] tabular-nums lg:text-[112px]">
          {fmtTemp(day.temperature_max_c)}
        </span>
        <span className="title hidden text-[28px] text-muted lg:inline">
          <span className="sr-only">{daysTexts[lang].lowest} </span>
          {fmtTemp(day.temperature_min_c)}
        </span>
      </p>
      <div className="hidden pt-5 lg:block">
        <DayRain
          mm={day.precipitation_sum_mm}
          chance={day.precipitation_probability_pct}
        />
      </div>
    </li>
  );
}
