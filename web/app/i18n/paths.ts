/**
 * The language is in the address and nowhere else: "/kennis" is Dutch,
 * "/de/kennis" the same page in German. Paths in the code are written without
 * a prefix; these functions add it and take it off.
 */

import { DEFAULT_LANG, type Lang, LANGUAGES } from "./languages";

/** The part after the first slash. A data request for "/en" is "/en.data". */
const FIRST_SEGMENT = /^\/([a-z]{2})(?=\/|\.data$|$)/;

/** The language of an address; Dutch for anything without a known prefix. */
export function langOf(pathname: string): Lang {
  const segment = FIRST_SEGMENT.exec(pathname)?.[1];
  return (
    LANGUAGES.find((lang) => lang !== DEFAULT_LANG && lang === segment) ??
    DEFAULT_LANG
  );
}

/** "/de/kennis" as "/kennis": the page, whatever its language. */
export function barePath(pathname: string): string {
  const lang = langOf(pathname);
  return lang === DEFAULT_LANG
    ? pathname
    : pathname.slice(lang.length + 1) || "/";
}

/** The address of a page in a language: "/kennis" becomes "/de/kennis". */
export function localePath(lang: Lang, path: string): string {
  if (lang === DEFAULT_LANG) return path;
  // "/", "/?zoek" and "/#radar" belong right behind the prefix.
  return `/${lang}${path.replace(/^\/(?=$|[?#])/, "")}`;
}

/** The same page in every language, for the switcher, hreflang and sitemap. */
export function translationsOf(path: string): { lang: Lang; path: string }[] {
  return LANGUAGES.map((lang) => ({ lang, path: localePath(lang, path) }));
}
