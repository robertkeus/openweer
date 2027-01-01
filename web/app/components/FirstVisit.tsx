/**
 * What the answer's spot shows before a place is chosen. The question sits
 * where the answer will be; three cities show what it will look like.
 */

import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { useCountry } from "~/i18n/SiteContext";
import { homeTexts } from "~/i18n/texts/home";
import { placeTexts } from "~/i18n/texts/place";
import type { PlacesResponse } from "~/lib/api";
import { shortAnswer } from "~/lib/answer";
import { type Country, localName } from "~/lib/locations";
import { timeZoneOf } from "~/lib/time-zone";
import { useGeolocation } from "~/lib/use-geolocation";
import { HEADLINE } from "./AnswerBlock";
import { Icon } from "./icons";
import type { SelectedPlace } from "./PlaceSearch";

const EXAMPLES: Readonly<Record<Country, readonly string[]>> = {
  nl: ["Amsterdam", "Utrecht", "Rotterdam"],
  be: ["Brussel", "Gent", "Luik"],
  de: ["Berlijn", "Hamburg", "München"],
  gb: ["Londen", "Manchester", "Glasgow"],
};

interface Props {
  places: PlacesResponse | null;
  onSelect: (place: SelectedPlace) => void;
  onSearch: () => void;
}

export function FirstVisit({ places, onSelect, onSearch }: Props) {
  const lang = useLanguage();
  const t = useTexts(homeTexts).first;
  const { resolving, error, resolve } = useGeolocation(onSelect);
  const examples = EXAMPLES[useCountry()].flatMap(
    (name) => places?.places.find((p) => p.name === name) ?? [],
  );
  return (
    <div className="grid gap-2 lg:gap-[18px]">
      <h1 className={HEADLINE}>
        {t.headline[0]} <br className="max-lg:hidden" />
        {t.headline[1]}
      </h1>
      <p className="max-w-[380px] text-sm leading-normal lg:text-base">
        {t.detail}
      </p>
      <div className="grid grid-cols-[1fr_auto] gap-2 pt-1 lg:grid-cols-1 lg:gap-3 lg:pt-1.5">
        <button
          type="button"
          className="btn"
          onClick={() => void resolve()}
          disabled={resolving}
        >
          {resolving ? t.locating : t.useLocation}
          <Icon name="ArrowRight" className="size-[18px]" />
        </button>
        <button type="button" className="btn btn-ghost" onClick={onSearch}>
          <span className="max-lg:sr-only">{placeTexts[lang].search}</span>
          <Icon name="Search" className="size-[18px]" />
        </button>
      </div>
      {error ? (
        <p role="alert" className="border-l-4 border-now py-1 pl-3 text-sm">
          {error}
        </p>
      ) : null}
      {examples.length ? (
        <ul className="mt-4 hidden border-t border-ink text-sm lg:block">
          {examples.map((p) => (
            <li key={p.name} className="border-t border-line first:border-0">
              <button
                type="button"
                onClick={() =>
                  onSelect({
                    name: localName(p.name, lang),
                    lat: p.lat,
                    lon: p.lon,
                  })
                }
                className="flex h-[43px] w-full cursor-pointer items-center justify-between hover:underline"
              >
                <span>{localName(p.name, lang)}</span>
                <span className="font-medium">
                  {shortAnswer(p.samples, lang, timeZoneOf(p))}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
