/** The languages of the site. Dutch comes first: it has no prefix in the address. */

export const LANGUAGES = ["nl", "en", "fr", "de"] as const;
export type Lang = (typeof LANGUAGES)[number];

export const DEFAULT_LANG: Lang = "nl";

interface Language {
  /** Its name in the language itself. */
  name: string;
  /** For Intl and schema.org: the country most of its readers live in. */
  locale: string;
  openGraph: string;
}

export const LANGUAGE: Record<Lang, Language> = {
  nl: { name: "Nederlands", locale: "nl-NL", openGraph: "nl_NL" },
  en: { name: "English", locale: "en-GB", openGraph: "en_GB" },
  fr: { name: "Français", locale: "fr-BE", openGraph: "fr_BE" },
  de: { name: "Deutsch", locale: "de-DE", openGraph: "de_DE" },
};

/**
 * What the site and the apps are called: the name in the address. The project * behind them is called OpenWeer in every language.
 */
export const SITE_NAME: Texts<string> = {
  nl: "OpenWeer",
  en: "OpenRainRadar",
  fr: "OpenWeer",
  de: "OpenRegenradar",
};

/** Marks text in another language than its page, such as an event's name. */
export function markLang(page: Lang, text: Lang): { lang?: Lang } {
  return page === text ? {} : { lang: text };
}

/** One set of texts per language; a missing language or key is a type error. */
export type Texts<T> = Readonly<Record<Lang, T>>;
