import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import type { Route } from "./+types/home";
import {
  AnswerBlock,
  AnswerLoading,
  AnswerUnavailable,
} from "~/components/AnswerBlock";
import { AskPanel, AskSection } from "~/components/Ask";
import { CurrentConditions } from "~/components/CurrentConditions";
import { Days } from "~/components/Days";
import { FirstVisit } from "~/components/FirstVisit";
import { Icon } from "~/components/icons";
import { JsonLd } from "~/components/JsonLd";
import { MapFrame } from "~/components/MapFrame";
import { MapMoment, MapPlayer } from "~/components/MapOverlays";
import { McpSection } from "~/components/Mcp";
import { PlaceSearch, type SelectedPlace } from "~/components/PlaceSearch";
import { RadarGuide } from "~/components/RadarGuide";
import { Sheet } from "~/components/Sheet";
import { SiteFooter } from "~/components/SiteFooter";
import { SiteHeader } from "~/components/SiteHeader";
import { Timeline } from "~/components/Timeline";
import {
  minutesFrom,
  momentText,
  sampleForFrame,
} from "~/components/timeline-model";
import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { langOfPage, siteOf } from "~/i18n/site";
import { useCountry, useSite } from "~/i18n/SiteContext";
import { askTexts } from "~/i18n/texts/ask";
import { homeTexts, introOf } from "~/i18n/texts/home";
import { radarTexts } from "~/i18n/texts/radar";
import { api } from "~/lib/api";
import { buildContext } from "~/lib/ai-chat";
import { answerNow, shortAnswer } from "~/lib/answer";
import {
  DEFAULT_FORECAST_HORIZON_HOURS,
  type ForecastHorizonHours,
} from "~/lib/frames";
import {
  DEFAULT_LOCATION,
  findLocationBySlug,
  localName,
} from "~/lib/locations";
import { getStoredLocation, setStoredLocation } from "~/lib/location-store";
import { useTheme } from "~/lib/theme";
import { TimeZoneContext, timeZoneOf } from "~/lib/time-zone";
import { useAiChat } from "~/lib/use-ai-chat";
import { formatHm } from "~/lib/format";
import { useLiveFrames } from "~/lib/use-live-frames";
import { usePlaceWeather } from "~/lib/use-place-weather";
import { useRadarTimeline } from "~/lib/use-radar-timeline";
import { useRadarTool } from "~/lib/webmcp/use-webmcp";
import { appNode, pageMeta, siteNodes } from "~/lib/seo";

export const headers: Route.HeadersFunction = () => ({
  Link: '</sitemap.xml>; rel="sitemap", </llms.txt>; rel="describedby"; type="text/plain"',
});

export function meta({ loaderData, location, matches }: Route.MetaArgs) {
  const lang = langOfPage({ location, matches });
  const site = loaderData?.site;
  const { title, description } = introOf(lang, site);
  // A chosen place has a page of its own: /locatie/utrecht.
  const query = new URLSearchParams(location.search);
  const unlisted = query.has("plaats") || query.has("zoek");
  return pageMeta({ title, description, path: "/", lang, site, unlisted });
}

export async function loader({ request }: Route.LoaderArgs) {
  const [frames, places] = await Promise.allSettled([
    api.frames(),
    api.places(),
  ]);
  return {
    site: siteOf(new URL(request.url).hostname),
    frames:
      frames.status === "fulfilled"
        ? frames.value
        : { frames: [], generated_at: "" },
    places: places.status === "fulfilled" ? places.value : null,
  };
}

/** Radar older than this is an outage, not a delay. */
const STALE_AFTER_MS = 30 * 60_000;

export default function Home({ loaderData }: Route.ComponentProps) {
  const lang = useLanguage();
  const site = useSite();
  const country = useCountry();
  const t = useTexts(homeTexts);
  const askTitle = useTexts(askTexts).title;
  // undefined until we know whether this browser remembers a place.
  const [place, setPlace] = useState<SelectedPlace | null | undefined>(
    undefined,
  );
  const shown = place ?? DEFAULT_LOCATION[country];
  const timeZone = timeZoneOf(shown);
  const [params, setParams] = useSearchParams();
  const [horizon, setHorizon] = useState<ForecastHorizonHours>(
    DEFAULT_FORECAST_HORIZON_HOURS,
  );
  const searchSheet = useRef<HTMLDialogElement>(null);
  const askSheet = useRef<HTMLDialogElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);

  const frames = useLiveFrames(loaderData.frames);
  const timeline = useRadarTimeline(frames, horizon);
  const { rain, weather, forecast, hourly, retry } = usePlaceWeather(
    place ?? null,
  );
  const chat = useAiChat();
  const { resolved: theme } = useTheme();

  // A link such as /?plaats=utrecht wins over the remembered place.
  const slug = params.get("plaats");
  useEffect(() => {
    const linked = slug ? findLocationBySlug(slug) : null;
    const stored = getStoredLocation();
    const next = linked ?? stored;
    setPlace(
      next
        ? { name: localName(next.name, lang), lat: next.lat, lon: next.lon }
        : null,
    );
  }, [slug, lang]);

  const openSearch = () => {
    if (window.matchMedia("(min-width: 1024px)").matches)
      searchInput.current?.focus();
    else {
      searchSheet.current?.showModal();
      searchSheet.current?.querySelector("input")?.focus();
    }
  };
  const wantsSearch = params.has("zoek");
  useEffect(() => {
    if (!wantsSearch) return;
    openSearch();
    setParams({}, { replace: true });
  }, [wantsSearch, setParams]);

  const choose = (next: SelectedPlace) => {
    setPlace(next);
    setStoredLocation(next);
    searchSheet.current?.close();
    if (slug) setParams({}, { replace: true });
  };
  useRadarTool(choose);

  const samples = useMemo(() => rain?.samples ?? [], [rain]);
  const scrubbing = timeline.currentIndex !== timeline.nowIndex;
  const cursor =
    scrubbing && timeline.current
      ? sampleForFrame(timeline.current, samples)
      : null;
  const nowFrame = timeline.frames[timeline.nowIndex];
  const unknown =
    scrubbing && !cursor && nowFrame && timeline.current?.kind === "hourly"
      ? {
          minutes: minutesFrom(nowFrame, timeline.current),
          iso: timeline.current.ts,
        }
      : null;
  const lastRadar =
    rain?.analysis_at ??
    timeline.frames.filter((f) => f.kind === "observed").at(-1)?.ts;
  const outage =
    rain === null ||
    (rain !== undefined &&
      (Date.now() - Date.parse(rain.analysis_at) > STALE_AFTER_MS ||
        !answerNow(samples, lang)));

  const context = buildContext({
    location: shown,
    rain: rain ?? null,
    cursorFrame: timeline.current,
    language: lang,
    theme,
  });
  const summary = shortAnswer(samples, lang, timeZone);

  return (
    <TimeZoneContext value={timeZone}>
      <SiteHeader
        active="radar"
        placeName={place?.name}
        onSearch={openSearch}
      />
      <main>
        <JsonLd nodes={[...siteNodes(lang, site), appNode(lang)]} />
        <div
          id="radar"
          className="flex h-[calc(100dvh-var(--header)-var(--app-bar))] min-h-[600px] flex-col lg:grid lg:max-h-[1200px] lg:min-h-[800px] lg:grid-cols-[calc(var(--gutter)+480px)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)_auto]"
        >
          <div className="flex flex-col px-5 pb-3.5 pt-1.5 lg:min-h-0 lg:overflow-y-auto lg:border-r lg:border-ink lg:pb-5 lg:pl-[var(--gutter)] lg:pr-12 lg:pt-0">
            <div className="hidden lg:block">
              <PlaceSearch
                current={place ?? null}
                onSelect={choose}
                inputRef={searchInput}
              />
            </div>
            <div className="lg:pt-9">
              {place === null ? (
                <FirstVisit
                  places={loaderData.places}
                  onSelect={choose}
                  onSearch={openSearch}
                />
              ) : place === undefined || rain === undefined ? (
                <AnswerLoading />
              ) : outage ? (
                <AnswerUnavailable since={lastRadar ?? null} onRetry={retry} />
              ) : (
                <AnswerBlock
                  samples={samples}
                  cursor={cursor}
                  unknown={unknown}
                />
              )}
            </div>
            {place === null ? null : (
              <div className="mt-auto hidden pt-8 lg:block">
                <CurrentConditions weather={place ? weather : undefined} />
              </div>
            )}
          </div>

          <div className="relative min-h-0 flex-1 border-t border-ink lg:border-t-0">
            <MapFrame
              frames={timeline.frames}
              currentIndex={timeline.currentIndex}
              place={place}
              view="auto"
              onPlacePick={choose}
              legend="responsive"
            >
              {place && outage ? (
                <MapMoment
                  now
                  text={
                    lastRadar
                      ? t.outage.since(formatHm(lastRadar, timeZone))
                      : t.outage.noImage
                  }
                />
              ) : timeline.current && nowFrame ? (
                <MapMoment
                  now={!scrubbing}
                  text={momentText(
                    minutesFrom(nowFrame, timeline.current),
                    timeline.current.ts,
                    lang,
                    timeZone,
                  )}
                  kind={radarTexts[lang].kind[timeline.current.kind]}
                />
              ) : null}
              {timeline.current ? (
                <MapPlayer
                  isPlaying={timeline.isPlaying}
                  onTogglePlay={timeline.togglePlay}
                  horizonHours={horizon}
                  onHorizonChange={setHorizon}
                />
              ) : null}
            </MapFrame>
          </div>

          <div className="lg:col-span-2">
            <Timeline
              frames={timeline.frames}
              currentIndex={timeline.currentIndex}
              nowIndex={timeline.nowIndex}
              isPlaying={timeline.isPlaying}
              rainSamples={samples}
              horizonHours={horizon}
              onHorizonChange={setHorizon}
              onSeek={timeline.seek}
              onTogglePlay={timeline.togglePlay}
              playerOnMap
              hint={place === null ? t.hint : undefined}
            />
          </div>

          <div className="flex h-12 flex-none border-t border-ink px-5 text-sm font-medium lg:hidden">
            {place ? (
              <a href="#weer" className="flex items-center gap-2">
                {t.comingDays}
                <Icon name="ChevronDown" className="size-[18px]" />
              </a>
            ) : null}
            <button
              type="button"
              onClick={() => askSheet.current?.showModal()}
              aria-haspopup="dialog"
              className="ml-auto flex items-center gap-2"
            >
              <Icon name="Chat" className="size-5" />
              {askTitle}
            </button>
          </div>
        </div>

        {place ? (
          <div id="weer">
            <a
              href="#radar"
              className="sticky top-0 z-20 flex h-[52px] items-center gap-2.5 border-y border-ink bg-bg px-5 lg:hidden"
            >
              <span aria-hidden="true" className="size-2.5 bg-now" />
              <span className="title text-xl">
                {outage ? t.outage.noImage : (summary ?? place.name)}
              </span>
              <span className="ml-auto flex items-center gap-1.5 text-sm font-medium">
                {t.map}
                <Icon name="ChevronUp" className="size-[18px]" />
              </span>
            </a>
            <div className="px-5 pt-1 lg:hidden">
              <div className="-mt-1">
                <CurrentConditions weather={weather} />
              </div>
            </div>
            <Days forecast={forecast} hourly={hourly} placeName={place.name} />
          </div>
        ) : null}
        <RadarGuide index={place ? "02" : "01"} />
        <AskSection chat={chat} context={context} index={place ? "03" : "02"} />
        <div className="h-12 lg:hidden" />
        <McpSection index={place ? "04" : "03"} />
      </main>
      <SiteFooter />

      <Sheet ref={searchSheet} title={t.choosePlace}>
        <PlaceSearch current={place ?? null} onSelect={choose} inline />
      </Sheet>
      <Sheet ref={askSheet} title={askTitle} aside={place?.name}>
        <AskPanel chat={chat} context={context} />
      </Sheet>
    </TimeZoneContext>
  );
}
