import { data, Link } from "react-router";
import type { Route } from "./+types/evenement";
import { EventRadarPanel } from "~/components/EventRadarPanel";
import { WeatherIcon } from "~/components/icons";
import { DayRain, MomentLabel, nowText, SectionHead } from "~/components/parts";
import { SiteFooter } from "~/components/SiteFooter";
import { SiteHeader } from "~/components/SiteHeader";
import { answerNow, nowcastOf } from "~/lib/answer";
import {
  api,
  ApiError,
  type DailyForecast,
  type WeatherEvent,
} from "~/lib/api";
import {
  conditionLabelNl,
  dayName,
  fmtTemp,
  formatLongDate,
  todayIso,
  wmoToCondition,
} from "~/lib/day";
import {
  eventJsonLd,
  eventMeta,
  formatEventDates,
  serializeJsonLd,
} from "~/lib/event-seo";
import { KNOWN_LOCATIONS } from "~/lib/locations";

export function meta({ data: loaderData }: Route.MetaArgs) {
  if (!loaderData) return [{ title: "OpenWeer — evenement" }];
  return eventMeta(loaderData.event);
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

const KIND_LABEL: Record<WeatherEvent["kind"], string> = {
  sport: "Sport",
  festival: "Festival",
  cultural: "Cultuur",
  national: "Nationaal",
};

export default function Evenement({ loaderData }: Route.ComponentProps) {
  const { event, frames, rain, forecast } = loaderData;
  const eventDays =
    forecast?.days.filter(
      (d) => d.date >= event.start_date && d.date <= event.end_date,
    ) ?? [];
  const nearestCity = findNearestCity(event.lat, event.lon);
  const samples = nowcastOf(rain?.samples ?? []);
  const answer = answerNow(samples);
  const [lead, ...paragraphs] = event.description_nl?.split("\n\n") ?? [];
  const facts = [
    KIND_LABEL[event.kind],
    formatEventDates(event.start_date, event.end_date),
    event.venue_name,
    event.municipality,
  ].filter(Boolean);

  return (
    <>
      <SiteHeader active="evenementen" />
      <main className="pb-12 lg:pb-[120px]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(eventJsonLd(event)),
          }}
        />
        <div className="wrap grid gap-6 pb-6 pt-5 lg:grid-cols-[1fr_432px] lg:items-end lg:pb-16 lg:pt-14">
          <div className="grid gap-3 lg:gap-6">
            <p className="label">{facts.join(", ")}</p>
            <h1 className="display text-balance text-[clamp(2.8rem,14vw,56px)] [overflow-wrap:anywhere] lg:text-[clamp(72px,9vw,132px)] lg:leading-[0.96]">
              {event.name}
            </h1>
          </div>
          {answer ? (
            <div className="grid gap-2 border-t border-ink pt-4 lg:gap-3.5 lg:pb-3.5">
              <MomentLabel>{nowText(samples[0].valid_at)}</MomentLabel>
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
            title="Verwachting"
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
              De verwachting verschijnt hier zodra {event.name} binnen acht
              dagen valt.
            </p>
          )}
        </section>

        <section aria-labelledby="over" className="wrap pt-10 lg:pt-28">
          <SectionHead
            id="over"
            index="02"
            title="Over het evenement"
            aside="Wikidata (CC0)"
          />
          <div className="grid gap-x-6 gap-y-8 pt-5 lg:grid-cols-[546px_1fr] lg:pt-12">
            <div>
              {lead ? (
                <p className="title max-w-[500px] text-xl lg:text-[28px]">
                  {lead}
                </p>
              ) : null}
              {paragraphs.map((p) => (
                <p key={p} className="max-w-[460px] pt-5 text-muted">
                  {p}
                </p>
              ))}
              <ul className="pt-5">
                {event.website ? (
                  <li>
                    <a
                      href={event.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link inline-flex min-h-11 items-center"
                    >
                      Website van {event.name}
                    </a>
                  </li>
                ) : null}
                {nearestCity ? (
                  <li>
                    <Link
                      to={`/locatie/${nearestCity.slug}`}
                      className="link inline-flex min-h-11 items-center"
                    >
                      Weer in {nearestCity.name}
                    </Link>
                  </li>
                ) : null}
                <li>
                  <Link
                    to="/evenementen"
                    className="link inline-flex min-h-11 items-center"
                  >
                    Alle evenementen
                  </Link>
                </li>
              </ul>
            </div>
            {event.faq.length > 0 ? (
              <dl className="border-t border-ink">
                {event.faq.map((item) => (
                  <div
                    key={item.question}
                    className="border-t border-line pb-7 pt-5 first:border-0"
                  >
                    <dt className="title text-xl">{item.question}</dt>
                    <dd className="max-w-[600px] pt-2 text-muted">
                      {item.answer}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function EventDay({ day }: { day: DailyForecast }) {
  const kind = wmoToCondition(day.weather_code);
  const today = day.date === todayIso();
  const [weekday, ...date] = formatLongDate(day.date).split(" ");
  return (
    <li
      className={`flex items-center justify-between border-t border-line py-4 first:border-0 lg:block lg:border-t lg:border-ink lg:py-0 lg:pt-4 lg:first:border-t ${today ? "lg:shadow-[0_-3px_0_var(--color-ink)]" : ""}`}
    >
      <div className="flex-1 lg:flex lg:justify-between">
        <div>
          <h3 className="title text-xl lg:text-[28px]">
            {today ? dayName(day) : weekday}
          </h3>
          <p className="label text-muted">{date.join(" ")}</p>
        </div>
        <WeatherIcon kind={kind} className="hidden size-9 lg:block" />
      </div>
      <div className="flex-1 lg:hidden">
        <WeatherIcon kind={kind} className="mb-1.5 size-6" />
        <DayRain mm={day.precipitation_sum_mm} />
      </div>
      <span className="sr-only">{conditionLabelNl(kind)}</span>
      <p className="flex items-baseline gap-3.5 lg:pt-9">
        <span className="display text-[52px] tabular-nums lg:text-[112px]">
          {fmtTemp(day.temperature_max_c)}
        </span>
        <span className="title hidden text-[28px] text-muted lg:inline">
          <span className="sr-only">minimaal </span>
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

function findNearestCity(lat: number, lon: number) {
  let best = null;
  let bestD = Infinity;
  for (const city of KNOWN_LOCATIONS) {
    const d = (city.lat - lat) ** 2 + (city.lon - lon) ** 2;
    if (d < bestD) {
      bestD = d;
      best = city;
    }
  }
  return best;
}
