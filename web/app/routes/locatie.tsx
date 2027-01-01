import { useMemo } from "react";
import { data } from "react-router";
import type { Route } from "./+types/locatie";
import { AnswerUnavailable } from "~/components/AnswerBlock";
import { ClimateSection } from "~/components/ClimateSection";
import { CurrentConditions } from "~/components/CurrentConditions";
import { Days } from "~/components/Days";
import { Icon } from "~/components/icons";
import { MomentLabel, nowText } from "~/components/parts";
import { PlacesGrid } from "~/components/PlacesGrid";
import { RainColumns } from "~/components/RainColumns";
import { SiteFooter } from "~/components/SiteFooter";
import { SiteHeader } from "~/components/SiteHeader";
import { StaticRadar } from "~/components/StaticRadar";
import { buildTicks } from "~/components/timeline-model";
import { climateOf } from "~/content/city-climate.server";
import { Link } from "~/i18n/Link";
import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { langOfPage, langOfRequest } from "~/i18n/site";
import { answerTexts } from "~/i18n/texts/answer";
import { placeTexts } from "~/i18n/texts/place";
import { api, type RainSample } from "~/lib/api";
import { answerNow, nowcastOf } from "~/lib/answer";
import {
  type Country,
  countryOfPlace,
  findLocationBySlug,
  localName,
} from "~/lib/locations";
import { rainLevel } from "~/lib/rain-scale";
import { brandedTitle, pageMeta } from "~/lib/seo";
import { TimeZoneContext, timeZoneOf } from "~/lib/time-zone";
import { useLiveFrames } from "~/lib/use-live-frames";
import { usePlaceWeather } from "~/lib/use-place-weather";
import { useRadarTimeline } from "~/lib/use-radar-timeline";

/** Where the radar images are KNMI's. */
const KNMI_COUNTRIES: ReadonlySet<Country | undefined> = new Set(["nl", "be"]);

export function meta({
  data: loaderData,
  location: url,
  matches,
}: Route.MetaArgs) {
  const lang = langOfPage({ location: url, matches });
  const t = placeTexts[lang].page;
  const location = loaderData?.location;
  if (!location) return [{ title: t.missing }];
  const eightDays = (loaderData.forecast?.days.length ?? 0) >= 8;
  return pageMeta({
    title: brandedTitle(t.title(location.name, eightDays), lang),
    description: t.description(
      location.name,
      KNMI_COUNTRIES.has(countryOfPlace(location.slug)),
    ),
    path: `/locatie/${location.slug}`,
    lang,
  });
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  const known = findLocationBySlug(params.slug);
  if (!known) {
    throw data("Locatie onbekend", { status: 404 });
  }
  const location = { ...known, name: localName(known.name, lang) };
  const { lat, lon } = location;
  const [frames, rain, weather, forecast, places] = await Promise.all([
    api.frames().catch(() => ({ frames: [], generated_at: "" })),
    api.rain(lat, lon).catch(() => null),
    api.weather(lat, lon).catch(() => null),
    api.forecast(lat, lon).catch(() => null),
    api.places().catch(() => null),
  ]);
  const climate = climateOf(location.slug, lang);
  return { location, climate, frames, rain, weather, forecast, places };
}

export default function Locatie({ loaderData }: Route.ComponentProps) {
  const { location, places, climate } = loaderData;
  const lang = useLanguage();
  const t = useTexts(placeTexts).page;
  const { rain, weather, forecast, hourly, retry } = usePlaceWeather(
    location,
    loaderData,
  );
  const timeline = useRadarTimeline(useLiveFrames(loaderData.frames));
  const samples = useMemo(() => nowcastOf(rain?.samples ?? []), [rain]);
  const timeZone = timeZoneOf(location);
  const answer = answerNow(samples, lang, timeZone);

  return (
    <TimeZoneContext value={timeZone}>
      <SiteHeader />
      <main className="pb-12 lg:pb-[120px]">
        <div className="wrap grid gap-6 pb-6 pt-5 lg:grid-cols-[1fr_432px] lg:items-end lg:pb-14 lg:pt-14">
          {answer ? (
            <>
              <div className="grid gap-3.5 lg:gap-6">
                <MomentLabel>
                  {nowText(samples[0].valid_at, lang, timeZone)}
                </MomentLabel>
                <h1 className="display text-[min(15vw,56px)] lg:text-[clamp(72px,8vw,104px)]">
                  <span className="block">{location.name}, </span>
                  {answerTexts[lang].inPlace(answer.headline.join(" "))}
                </h1>
              </div>
              <div className="grid gap-6 lg:pb-3">
                <p className="max-w-[60ch]">{answer.detail}</p>
                <div className="grid gap-2">
                  <Link to={`/?plaats=${location.slug}`} className="btn">
                    {t.openRadar}
                    <Icon name="ArrowRight" className="size-[18px]" />
                  </Link>
                  {forecast?.days.length && hourly !== null ? (
                    <a
                      href="#dagen"
                      className="link flex min-h-11 w-fit items-center text-sm font-medium"
                    >
                      {t.toDays}
                    </a>
                  ) : null}
                </div>
              </div>
            </>
          ) : (
            <>
              <p className="display text-[min(15vw,56px)] lg:text-[clamp(72px,8vw,104px)]">
                {location.name}
              </p>
              <AnswerUnavailable
                since={rain?.analysis_at ?? null}
                onRetry={retry}
              />
            </>
          )}
        </div>

        <div className="grid border-y border-ink lg:h-[562px] lg:grid-cols-[minmax(0,1fr)_calc(var(--gutter)+480px)]">
          <StaticRadar
            frames={timeline.frames}
            currentIndex={timeline.currentIndex}
            place={location}
            className="h-[300px] lg:h-full"
          />
          <div className="border-t border-ink px-5 pb-6 pt-4 lg:border-l lg:border-t-0 lg:pl-12 lg:pr-[var(--gutter)] lg:pt-8">
            {samples.length ? (
              <>
                <h2 className="label">{t.nextHours}</h2>
                <div className="pb-6 pt-2">
                  <RainColumns
                    columns={samples.map(toColumn)}
                    ticks={buildTicks(
                      samples.map((s) => s.valid_at),
                      timeZone,
                    )}
                    nowIndex={0}
                    showSpans={false}
                  />
                </div>
              </>
            ) : null}
            <CurrentConditions weather={weather} detailed />
          </div>
        </div>

        <Days
          forecast={forecast}
          hourly={hourly}
          placeName={location.name}
          index="01"
        />
        {climate ? (
          <ClimateSection
            climate={climate}
            placeName={location.name}
            index="02"
          />
        ) : null}
        <PlacesGrid places={places} except={location.slug} index="03" />
      </main>
      <SiteFooter />
    </TimeZoneContext>
  );
}

function toColumn(s: RainSample) {
  return {
    key: s.valid_at,
    mm: s.mm_per_h,
    level: rainLevel(s.mm_per_h),
    kind: "nowcast" as const,
  };
}
