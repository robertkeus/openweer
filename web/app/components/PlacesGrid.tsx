import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { Link } from "~/i18n/Link";
import { useCountry } from "~/i18n/SiteContext";
import { placeTexts } from "~/i18n/texts/place";
import type { PlacesResponse } from "~/lib/api";
import { shortAnswer } from "~/lib/answer";
import { fmtTemp } from "~/lib/day";
import { formatHm } from "~/lib/format";
import {
  type Country,
  type Location,
  LOCATIONS,
  localName,
} from "~/lib/locations";
import { rainLevel } from "~/lib/rain-scale";
import { timeZoneOf, useTimeZone } from "~/lib/time-zone";
import { Icon } from "./icons";
import { RainSquare, SectionHead } from "./parts";

const COUNTRIES: readonly Country[] = ["nl", "gb", "be", "de"];

/** Every other city with its own answer. Those abroad are one click away. */
export function PlacesGrid({
  places,
  except,
  index,
}: {
  places: PlacesResponse | null;
  except: string;
  index: string;
}) {
  const t = useTexts(placeTexts);
  const home = useCountry();
  const timeZone = useTimeZone();
  const abroad = COUNTRIES.filter((country) => country !== home);
  const list = (country: Country) => (
    <ul className="grid gap-x-6 md:grid-cols-2 lg:grid-cols-4">
      {LOCATIONS[country]
        .filter((l) => l.slug !== except)
        .map((l) => (
          <PlaceLink
            key={l.slug}
            location={l}
            place={places?.places.find((p) => p.name === l.name)}
          />
        ))}
    </ul>
  );
  return (
    <section
      id="plaatsen"
      aria-labelledby="plaatsen-kop"
      className="wrap pt-10 lg:pt-28"
    >
      <SectionHead
        id="plaatsen-kop"
        index={index}
        title={t.others}
        aside={
          places ? t.radarAt(formatHm(places.analysis_at, timeZone)) : undefined
        }
      />
      <div className="pt-3 lg:pt-10">{list(home)}</div>
      {abroad.map((country) => (
        <details key={country} className="group/country border-t border-line">
          <summary className="flex h-[68px] cursor-pointer list-none items-center justify-between font-medium hover:underline lg:h-[84px] [&::-webkit-details-marker]:hidden">
            {t.country[country]}
            <Icon
              name="ChevronDown"
              className="size-5 group-open/country:rotate-180"
            />
          </summary>
          {list(country)}
        </details>
      ))}
      <Link
        to="/?zoek"
        className="flex h-[68px] items-center justify-between border-t border-line font-medium hover:underline lg:h-[84px]"
      >
        {t.search}
        <Icon name="Search" className="size-5" />
      </Link>
    </section>
  );
}

function PlaceLink({
  location,
  place,
}: {
  location: Location;
  place: PlacesResponse["places"][number] | undefined;
}) {
  const lang = useLanguage();
  const now = place?.samples.find((s) => s.minutes_ahead === 0);
  return (
    <li className="border-t border-line first:border-0 lg:first:border-t">
      <Link
        to={`/locatie/${location.slug}`}
        className="group flex h-[68px] items-center justify-between lg:h-[84px]"
      >
        <span>
          <span className="block font-medium group-hover:underline lg:title lg:text-xl">
            {localName(location.name, lang)}
          </span>
          {place ? (
            <span className="mt-0.5 flex items-center gap-2 text-sm text-muted">
              <RainSquare level={rainLevel(now?.mm_per_h ?? 0)} />
              {shortAnswer(place.samples, lang, timeZoneOf(location))}
            </span>
          ) : null}
        </span>
        {place && place.temperature_c !== null ? (
          <span className="title text-xl tabular-nums lg:text-[28px]">
            {fmtTemp(place.temperature_c)}
          </span>
        ) : null}
      </Link>
    </li>
  );
}
