/** The place on a line: shows where you are, becomes a search when you type. */

import { useEffect, useId, useRef, useState } from "react";
import { useTexts } from "~/i18n/LanguageContext";
import { placeTexts } from "~/i18n/texts/place";
import { type PlaceSuggestion, usePlaceSuggestions } from "~/lib/place-search";
import { useGeolocation } from "~/lib/use-geolocation";
import { Icon } from "./icons";

export interface SelectedPlace {
  name: string;
  lat: number;
  lon: number;
}

interface Props {
  current: SelectedPlace | null;
  onSelect: (place: SelectedPlace) => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  /** Shows the results in the page flow instead of over it (search sheet). */
  inline?: boolean;
}

export function PlaceSearch({
  current,
  onSelect,
  inputRef,
  inline = false,
}: Props) {
  const t = useTexts(placeTexts);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(inline);
  const [active, setActive] = useState(-1);
  const ownRef = useRef<HTMLInputElement>(null);
  const input = inputRef ?? ownRef;
  const wrapRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const { suggestions, searching } = usePlaceSuggestions(query);

  const finish = (place: SelectedPlace) => {
    onSelect({ name: place.name, lat: place.lat, lon: place.lon });
    setQuery("");
    setActive(-1);
    setOpen(inline);
    input.current?.blur();
  };
  const { resolving, error, resolve } = useGeolocation(finish);

  useEffect(() => {
    if (!open || inline) return;
    const close = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open, inline]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && !inline) {
      setOpen(false);
      input.current?.blur();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive(
        (a) =>
          (a + step + suggestions.length) % Math.max(1, suggestions.length),
      );
    } else if (e.key === "Enter") {
      const choice: PlaceSuggestion | undefined =
        suggestions[Math.max(0, active)];
      if (open && choice) {
        e.preventDefault();
        finish(choice);
      }
    }
  };

  return (
    <div ref={wrapRef} role="search" aria-label={t.label} className="relative">
      <div className="flex h-16 items-center gap-3.5 border-b border-ink">
        <Icon name="Search" className="size-5 flex-none" />
        <input
          ref={input}
          type="search"
          role="combobox"
          autoComplete="off"
          aria-label={t.search}
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
          placeholder={current?.name ?? t.search}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className={`title h-full min-w-0 flex-1 bg-transparent text-xl outline-none [&::-webkit-search-cancel-button]:hidden ${current ? "placeholder:text-ink focus:placeholder:text-muted" : "placeholder:text-muted"} placeholder:opacity-100`}
        />
        <button
          type="button"
          onClick={() => void resolve()}
          disabled={resolving}
          aria-label={t.useCurrent}
          aria-describedby={error ? `${id}-error` : undefined}
          className="-mr-3 grid size-11 flex-none cursor-pointer place-items-center disabled:opacity-50"
        >
          <Icon name="Locate" className="size-5" />
        </button>
      </div>

      {open ? (
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-label={t.results}
          className={
            inline
              ? ""
              : "absolute inset-x-0 top-full z-30 max-h-[400px] overflow-auto border border-t-0 border-ink bg-bg"
          }
        >
          {suggestions.map((s, i) => (
            <li
              key={s.key}
              role="none"
              className="border-t border-line first:border-0"
            >
              <button
                type="button"
                role="option"
                id={`${id}-${i}`}
                tabIndex={-1}
                aria-selected={i === active || s.name === current?.name}
                onClick={() => finish(s)}
                className={`flex h-12 w-full cursor-pointer items-center justify-between gap-3 text-left hover:bg-surface ${i === active ? "bg-surface" : ""} ${inline ? "" : "px-4"}`}
              >
                <span className="font-medium">{s.name}</span>
                {s.detail ? (
                  <span className="truncate text-sm text-muted">
                    {s.detail}
                  </span>
                ) : null}
              </button>
            </li>
          ))}
          {suggestions.length === 0 ? (
            <li
              role="none"
              className={`py-3.5 text-sm text-muted ${inline ? "" : "px-4"}`}
            >
              {searching ? t.searching : t.notFound}
            </li>
          ) : null}
        </ul>
      ) : null}

      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="border-l-4 border-now py-2 pl-3 text-sm"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
