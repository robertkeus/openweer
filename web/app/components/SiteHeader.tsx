/** Site navigation: a numbered index on wide screens, a full menu on phones. */

import { useRef } from "react";
import { Link } from "react-router";
import { type ThemeMode, useTheme } from "~/lib/theme";
import { Icon } from "./icons";
import { Mark } from "./Mark";
import { Sheet } from "./Sheet";

const REPO = "https://github.com/robertkeus/openweer";
const LINKS = [
  { id: "radar", label: "Radar", to: "/" },
  { id: "evenementen", label: "Evenementen", to: "/evenementen" },
  { id: "kennis", label: "Kennis", to: "/kennis" },
  { id: "github", label: "GitHub", to: REPO },
] as const;

const THEMES: { mode: ThemeMode; label: string }[] = [
  { mode: "system", label: "Systeem" },
  { mode: "light", label: "Licht" },
  { mode: "dark", label: "Donker" },
];

interface Props {
  active?: "radar" | "evenementen" | "kennis";
  /** Phones show the place instead of the site name on the radar page. */
  placeName?: string;
  /** Opens the place search on phones; other pages link to it. */
  onSearch?: () => void;
}

export function SiteHeader({ active, placeName, onSearch }: Props) {
  const menuRef = useRef<HTMLDialogElement>(null);
  const { mode, resolved, setMode } = useTheme();

  return (
    // On the phone's radar the answer follows the place name without a line.
    <header
      className={`wrap flex h-[var(--header)] items-center border-b border-ink bg-bg lg:gap-6 ${active === "radar" ? "max-lg:border-transparent" : ""}`}
    >
      <Link to="/" className="flex items-center gap-3 lg:w-[204px]">
        <Mark className="size-[22px] lg:size-6" />
        <span className="title text-xl">
          {placeName ? (
            <>
              <span className="lg:hidden">{placeName}</span>
              <span className="hidden lg:inline">OpenWeer</span>
            </>
          ) : (
            "OpenWeer"
          )}
        </span>
        <span className="sr-only">, naar de radar</span>
      </Link>

      <nav aria-label="Hoofdmenu" className="hidden gap-6 self-stretch lg:flex">
        {LINKS.map((link, i) => (
          <NavLink
            key={link.id}
            link={link}
            current={link.id === active}
            className={`flex w-[140px] items-center xl:w-[204px] gap-2.5 border-b-4 pt-1 text-sm font-medium hover:border-line ${link.id === active ? "border-ink hover:border-ink" : "border-transparent"}`}
          >
            <span
              aria-hidden="true"
              className="label text-[13px] font-normal text-muted"
            >
              0{i + 1}
            </span>
            {link.label}
          </NavLink>
        ))}
      </nav>

      <button
        type="button"
        onClick={() => setMode(resolved === "dark" ? "light" : "dark")}
        aria-label={resolved === "dark" ? "Licht thema" : "Donker thema"}
        className="-mr-3 ml-auto hidden size-11 cursor-pointer place-items-center lg:grid"
      >
        <Icon
          name={resolved === "dark" ? "Dark" : "Light"}
          className="size-5"
        />
      </button>

      <div className="-mr-3 ml-auto flex lg:hidden">
        {onSearch ? (
          <button
            type="button"
            onClick={onSearch}
            aria-label="Zoek een plaats"
            className="grid size-12 place-items-center"
          >
            <Icon name="Search" className="size-5" />
          </button>
        ) : (
          <Link
            to="/?zoek"
            aria-label="Zoek een plaats"
            className="grid size-12 place-items-center"
          >
            <Icon name="Search" className="size-5" />
          </Link>
        )}
        <button
          type="button"
          onClick={() => menuRef.current?.showModal()}
          aria-label="Menu"
          aria-haspopup="dialog"
          className="grid size-12 place-items-center"
        >
          <Icon name="Menu" className="size-[22px]" />
        </button>
      </div>

      <Sheet ref={menuRef} title="Menu">
        <nav aria-label="Menu" className="pt-10">
          {LINKS.map((link, i) => (
            <NavLink
              key={link.id}
              link={link}
              current={link.id === active}
              onClick={() => menuRef.current?.close()}
              className="flex h-[88px] items-center gap-5 border-t border-line last:border-b"
            >
              <span aria-hidden="true" className="label w-6 text-muted">
                0{i + 1}
              </span>
              <span
                className={`display text-[40px] ${link.id === active ? "underline decoration-2 underline-offset-8" : ""}`}
              >
                {link.label}
              </span>
            </NavLink>
          ))}
        </nav>
        <fieldset className="mt-16 flex min-h-[60px] items-center border-b border-line">
          <legend className="float-left mr-auto">Thema</legend>
          {THEMES.map((t) => (
            <label
              key={t.mode}
              className="flex min-h-11 cursor-pointer items-center px-2.5 text-sm text-muted last:pr-0 has-[:checked]:font-medium has-[:checked]:text-ink has-[:checked]:underline has-[:checked]:underline-offset-4 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ink"
            >
              <input
                type="radio"
                name="theme"
                className="sr-only"
                checked={mode === t.mode}
                onChange={() => setMode(t.mode)}
              />
              {t.label}
            </label>
          ))}
        </fieldset>
        <p className="label py-6 text-muted">Weerdata © KNMI, CC BY 4.0</p>
      </Sheet>
    </header>
  );
}

function NavLink({
  link,
  current,
  children,
  ...props
}: {
  link: (typeof LINKS)[number];
  current: boolean;
  className: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return link.to.startsWith("http") ? (
    <a href={link.to} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  ) : (
    <Link to={link.to} aria-current={current ? "page" : undefined} {...props}>
      {children}
    </Link>
  );
}
