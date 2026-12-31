import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { Link } from "~/i18n/Link";
import { placeTexts } from "~/i18n/texts/place";
import type { PlacesResponse } from "~/lib/api";
import { shortAnswer } from "~/lib/answer";
import { fmtTemp } from "~/lib/day";
import { formatHm } from "~/lib/format";
import { KNOWN_LOCATIONS, localName } from "~/lib/locations";
import { rainLevel } from "~/lib/rain-scale";
import { Icon } from "./icons";
import { RainSquare, SectionHead } from "./parts";

/** Every other city with its own answer, so the list is worth scanning. */
export function PlacesGrid({
  places,
  except,
  index,
}: {
  places: PlacesResponse | null;
  except: string;
  index: string;
}) {
  const lang = useLanguage();
  const t = useTexts(placeTexts);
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
        aside={places ? t.radarAt(formatHm(places.analysis_at)) : undefined}
      />
      <ul className="grid gap-x-6 pt-3 md:grid-cols-2 lg:grid-cols-4 lg:pt-10">
        {KNOWN_LOCATIONS.filter((l) => l.slug !== except).map((l) => {
          const place = places?.places.find((p) => p.name === l.name);
          const now = place?.samples.find((s) => s.minutes_ahead === 0);
          return (
            <li
              key={l.slug}
              className="border-t border-line first:border-0 lg:first:border-t"
            >
              <Link
                to={`/locatie/${l.slug}`}
                className="group flex h-[68px] items-center justify-between lg:h-[84px]"
              >
                <span>
                  <span className="block font-medium group-hover:underline lg:title lg:text-xl">
                    {localName(l.name, lang)}
                  </span>
                  {place ? (
                    <span className="mt-0.5 flex items-center gap-2 text-sm text-muted">
                      <RainSquare level={rainLevel(now?.mm_per_h ?? 0)} />
                      {shortAnswer(place.samples, lang)}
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
        })}
        <li className="border-t border-line">
          <Link
            to="/?zoek"
            className="flex h-[68px] items-center justify-between font-medium hover:underline lg:h-[84px]"
          >
            {t.search}
            <Icon name="Search" className="size-5" />
          </Link>
        </li>
      </ul>
    </section>
  );
}
