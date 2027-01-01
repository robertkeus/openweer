/** The language of a page is in its address: "/kennis" is Dutch, "/de/kennis" German. */

export const TRANSLATIONS = ["en", "fr", "de"];

export const ORIGINS = ["https://openweer.nl", "https://openweer.be"];
const [NL, BE] = ORIGINS;

/**
 * The same rules as app/i18n/site.ts: French and the Belgian cities in Dutch
 * live on openweer.be, and each site has a Dutch radar page.
 */
export function homeOf(path, base, isBelgian) {
  const lang = langOf(path);
  if (lang === "fr") return BE;
  if (lang !== "nl") return NL;
  const onBe =
    /^https?:\/\/(www\.openweer\.be|openweer\.be|be\.localhost)/.test(base);
  return (path === "/" ? onBe : isBelgian) ? BE : NL;
}

export function langOf(path) {
  const first = path.split("/")[1];
  return TRANSLATIONS.includes(first) ? first : "nl";
}

/** "/de/kennis" as "/kennis". */
export function barePath(path) {
  return langOf(path) === "nl" ? path : path.slice(3) || "/";
}
