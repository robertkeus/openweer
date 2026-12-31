/** The language of a page is in its address: "/kennis" is Dutch, "/de/kennis" German. */

export const TRANSLATIONS = ["en", "fr", "de"];

export function langOf(path) {
  const first = path.split("/")[1];
  return TRANSLATIONS.includes(first) ? first : "nl";
}

/** "/de/kennis" as "/kennis". */
export function barePath(path) {
  return langOf(path) === "nl" ? path : path.slice(3) || "/";
}
