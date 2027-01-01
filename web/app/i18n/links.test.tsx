import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { SiteFooter } from "~/components/SiteFooter";
import { LanguageContext } from "./LanguageContext";
import { LANGUAGES, type Lang } from "./languages";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Link } from "./Link";
import type { Site } from "./site";
import { SiteContext } from "./SiteContext";

const show = (
  ui: React.ReactNode,
  lang: Lang,
  at: string,
  site: Site = "copy",
) =>
  render(
    <SiteContext value={site}>
      <LanguageContext value={lang}>
        <MemoryRouter initialEntries={[at]}>{ui}</MemoryRouter>
      </LanguageContext>
    </SiteContext>,
  );

describe("Link", () => {
  it.each([
    ["nl", "/kennis"],
    ["de", "/de/kennis"],
  ] as const)("keeps the language in %s", (lang, href) => {
    show(<Link to="/kennis">x</Link>, lang, "/");
    expect(screen.getByRole("link")).toHaveAttribute("href", href);
  });
});

describe("LanguageSwitcher", () => {
  it("leads to the same page, each language under its own name", () => {
    show(<LanguageSwitcher linkClassName="" />, "fr", "/fr/kennis/ijzel?a=b");
    const nav = screen.getByRole("navigation", { name: "Langue" });
    const links = within(nav).getAllByRole("link");
    expect(
      links.map((a) => [
        a.textContent,
        a.getAttribute("lang"),
        a.getAttribute("hreflang"),
        a.getAttribute("href"),
      ]),
    ).toEqual([
      ["Nederlands", "nl", "nl", "/kennis/ijzel?a=b"],
      ["English", "en", "en", "/en/kennis/ijzel?a=b"],
      ["Français", "fr", "fr", "/fr/kennis/ijzel?a=b"],
      ["Deutsch", "de", "de", "/de/kennis/ijzel?a=b"],
    ]);
    expect(links[2]).toHaveAttribute("aria-current", "true");
  });

  it("crosses to the site a language lives on", () => {
    show(<LanguageSwitcher linkClassName="" />, "nl", "/kennis", "be");
    const links = screen.getAllByRole("link");
    expect(links.map((a) => a.getAttribute("href"))).toEqual([
      "/kennis",
      "https://openrainradar.com/kennis",
      "/fr/kennis",
      "https://openregenradar.de/kennis",
    ]);
  });
});

describe("on openregenradar.de", () => {
  it("gives German links no prefix", () => {
    show(<Link to="/kennis">x</Link>, "de", "/", "de");
    expect(screen.getByRole("link")).toHaveAttribute("href", "/kennis");
  });

  it("leads to the other languages from a page without one", () => {
    show(<LanguageSwitcher linkClassName="" />, "de", "/kennis", "de");
    const links = screen.getAllByRole("link");
    expect(links.map((a) => a.getAttribute("href"))).toEqual([
      "https://openweer.nl/kennis",
      "https://openrainradar.com/kennis",
      "https://openweer.be/fr/kennis",
      "/kennis",
    ]);
  });
});

describe("on openrainradar.com", () => {
  it("gives English links no prefix", () => {
    show(<Link to="/kennis">x</Link>, "en", "/", "gb");
    expect(screen.getByRole("link")).toHaveAttribute("href", "/kennis");
  });
});

describe("SiteFooter", () => {
  it.each(LANGUAGES)("keeps every link in %s", (lang) => {
    const prefix = lang === "nl" ? "/" : `/${lang}/`;
    show(<SiteFooter />, lang, prefix);
    for (const page of ["evenementen", "kennis", "docs", "privacy", "terms"]) {
      const links = screen
        .getAllByRole("link")
        .map((a) => a.getAttribute("href"));
      expect(links).toContain(prefix + page);
    }
  });
});
