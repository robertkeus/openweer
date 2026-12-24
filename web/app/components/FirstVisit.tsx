/**
 * What the answer's spot shows before a place is chosen. The question sits
 * where the answer will be; three cities show what it will look like.
 */

import type { PlacesResponse } from "~/lib/api";
import { shortAnswer } from "~/lib/answer";
import { useGeolocation } from "~/lib/use-geolocation";
import { Icon } from "./icons";
import type { SelectedPlace } from "./PlaceSearch";

const EXAMPLES = ["Amsterdam", "Utrecht", "Rotterdam"];

interface Props {
  places: PlacesResponse | null;
  onSelect: (place: SelectedPlace) => void;
  onSearch: () => void;
}

export function FirstVisit({ places, onSelect, onSearch }: Props) {
  const { resolving, error, resolve } = useGeolocation(onSelect);
  const examples = EXAMPLES.flatMap(
    (name) => places?.places.find((p) => p.name === name) ?? [],
  );
  return (
    <div className="grid gap-3 lg:gap-[18px]">
      <h1 className="display text-[46px] lg:text-[76px]">
        Waar is
        <br />
        het droog?
      </h1>
      <p className="max-w-[380px] text-sm leading-normal lg:text-base">
        Kies je plek, dan zeggen we tot hoe laat. We gebruiken je locatie alleen
        om het weer op te halen.
      </p>
      <div className="grid gap-3 lg:pt-1.5">
        <button
          type="button"
          className="btn"
          onClick={() => void resolve()}
          disabled={resolving}
        >
          {resolving ? "Locatie zoeken" : "Gebruik mijn locatie"}
          <Icon name="ArrowRight" className="size-[18px]" />
        </button>
        <button type="button" className="btn btn-ghost" onClick={onSearch}>
          Zoek een plaats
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
                  onSelect({ name: p.name, lat: p.lat, lon: p.lon })
                }
                className="flex h-[43px] w-full cursor-pointer items-center justify-between hover:underline"
              >
                <span>{p.name}</span>
                <span className="font-medium">{shortAnswer(p.samples)}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
