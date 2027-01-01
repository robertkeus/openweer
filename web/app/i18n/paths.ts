/**
 * The language is in the address and nowhere else: "/kennis" is Dutch,
 * "/de/kennis" the same page in German. Paths in the code are written without
 * a prefix; these functions add it and take it off.
 *
 * `own` is the language a site has no prefix for: German on openregenradar.de,
 * English on openrainradar.com, Dutch everywhere else. See site.ts.
 */

import { DEFAULT_LANG, type Lang, LANGUAGES } from "./languages";

/** The part after the first slash. A data request for "/en" is "/en.data". */
const FIRST_SEGMENT = /^\/([a-z]{2})(?=\/|\.data$|$)/;

/** The language the address starts with. Dutch has no prefix on any site. */
function prefixOf(pathname: string): Lang | undefined {
  const segment = FIRST_SEGMENT.exec(pathname)?.[1];
  return LANGUAGES.find((lang) => lang !== DEFAULT_LANG && lang === segment);
}

/** The language of an address; the site's own for anything without a prefix. */
export function langOf(pathname: string, own: Lang = DEFAULT_LANG): Lang {
  return prefixOf(pathname) ?? own;
}

/** "/de/kennis" as "/kennis": the page, whatever its language. */
export function barePath(pathname: string): string {
  const prefix = prefixOf(pathname);
  return prefix ? pathname.slice(prefix.length + 1) || "/" : pathname;
}

/** The address of a page in a language: "/kennis" becomes "/de/kennis". */
export function localePath(
  lang: Lang,
  path: string,
  own: Lang = DEFAULT_LANG,
): string {
  if (lang === own) return path;
  // "/", "/?zoek" and "/#radar" belong right behind the prefix.
  return `/${lang}${path.replace(/^\/(?=$|[?#])/, "")}`;
}
