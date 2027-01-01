/** Site navigation: a numbered index on wide screens, a full menu on phones. */

import { useRef } from "react";
import { useTexts } from "~/i18n/LanguageContext";
import { SITE_NAME } from "~/i18n/languages";
import { Link } from "~/i18n/Link";
import { LanguageSwitcher } from "~/i18n/LanguageSwitcher";
import { placeTexts } from "~/i18n/texts/place";
import { siteTexts } from "~/i18n/texts/site";
import { type ThemeMode, useTheme } from "~/lib/theme";
import { Icon } from "./icons";
import { Mark } from "./Mark";
import { Sheet } from "./Sheet";

const REPO = "https://github.com/robertkeus/OpenRainRadar";
const LINKS = [
  { id: "radar", to: "/" },
  { id: "evenementen", to: "/evenementen" },
  { id: "kennis", to: "/kennis" },
  { id: "github", to: REPO },
] as const;

const THEMES: readonly ThemeMode[] = ["system", "light", "dark"];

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
  const t = useTexts(siteTexts);
  const siteName = useTexts(SITE_NAME);
  const searchLabel = useTexts(placeTexts).search;
  const labels = {
    radar: t.menu.radar,
    evenementen: t.menu.events,
    kennis: t.menu.knowledge,
    github: "GitHub",
  };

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
              <span className="hidden lg:inline">{siteName}</span>
            </>
          ) : (
            siteName
          )}
        </span>
        <span className="sr-only">{t.menu.toRadar}</span>
      </Link>

      <nav
        aria-label={t.menu.main}
        className="hidden gap-6 self-stretch lg:flex"
      >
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
            {labels[link.id]}
          </NavLink>
        ))}
      </nav>

      <button
        type="button"
        onClick={() => setMode(resolved === "dark" ? "light" : "dark")}
        aria-label={resolved === "dark" ? t.theme.toLight : t.theme.toDark}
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
            aria-label={searchLabel}
            className="grid size-12 place-items-center"
          >
            <Icon name="Search" className="size-5" />
          </button>
        ) : (
          <Link
            to="/?zoek"
            aria-label={searchLabel}
            className="grid size-12 place-items-center"
          >
            <Icon name="Search" className="size-5" />
          </Link>
        )}
        <button
          type="button"
          onClick={() => menuRef.current?.showModal()}
          aria-label={t.menu.title}
          aria-haspopup="dialog"
          className="grid size-12 place-items-center"
        >
          <Icon name="Menu" className="size-[22px]" />
        </button>
      </div>

      <Sheet ref={menuRef} title={t.menu.title}>
        <nav aria-label={t.menu.title} className="pt-10">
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
                {labels[link.id]}
              </span>
            </NavLink>
          ))}
        </nav>
        <fieldset className="mt-16 flex min-h-[60px] items-center border-b border-line">
          <legend className="float-left mr-auto">{t.theme.title}</legend>
          {THEMES.map((option) => (
            <label
              key={option}
              className="flex min-h-11 cursor-pointer items-center px-2.5 text-sm text-muted last:pr-0 has-[:checked]:font-medium has-[:checked]:text-ink has-[:checked]:underline has-[:checked]:underline-offset-4 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ink"
            >
              <input
                type="radio"
                name="theme"
                className="sr-only"
                checked={mode === option}
                onChange={() => setMode(option)}
              />
              {t.theme[option]}
            </label>
          ))}
        </fieldset>
        <LanguageSwitcher
          className="border-b border-line py-2"
          linkClassName="flex min-h-11 items-center text-sm text-muted aria-[current]:font-medium aria-[current]:text-ink"
        />
        <p className="label py-6 text-muted">{t.menu.credit}</p>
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
