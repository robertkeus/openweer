/**
 * The language of a page is in its address: "/kennis" is Dutch, "/de/kennis"
 * German. On openregenradar.de every page is German and on openrainradar.com
 * English, without a prefix.
 */

export const TRANSLATIONS = ["en", "fr", "de"];

export const ORIGINS = [
  "https://openweer.nl",
  "https://openweer.be",
  "https://openregenradar.de",
  "https://openrainradar.com",
];
const [NL, BE, DE, GB] = ORIGINS;

/** The German site, or a local copy of it. */
const isGerman = (base) =>
  /^https?:\/\/(www\.openregenradar\.de|openregenradar\.de|de\.localhost)/.test(
    base,
  );
/** The English site, or a local copy of it. */
const isEnglish = (base) =>
  /^https?:\/\/(www\.openrainradar\.com|openrainradar\.com|en\.localhost)/.test(
    base,
  );
const isBelgianSite = (base) =>
  /^https?:\/\/(www\.openweer\.be|openweer\.be|be\.localhost)/.test(base);

/** The site that runs at `base`; any other copy counts as the Dutch one. */
export function siteOf(base) {
  if (isGerman(base)) return DE;
  if (isEnglish(base)) return GB;
  return isBelgianSite(base) ? BE : NL;
}

/** The Dutch pages that openweer.nl and openweer.be both have. */
export const hasBelgianVersion = (page) =>
  page === "/" || page === "/evenementen";

/**
 * The one address of a page, by the same rules as app/i18n/site.ts: French and
 * the Belgian cities and events in Dutch live on openweer.be, German on
 * openregenradar.de and English on openrainradar.com.
 */
export function addressOf(lang, page, base, isBelgianPage) {
  if (lang === "de") return DE + page;
  if (lang === "en") return GB + page;
  if (lang === "fr") return `${BE}/fr${page === "/" ? "" : page}`;
  const onBe = hasBelgianVersion(page) ? isBelgianSite(base) : isBelgianPage;
  return (onBe ? BE : NL) + page;
}

function prefixOf(path) {
  const first = path.split("/")[1];
  return TRANSLATIONS.includes(first) ? first : undefined;
}

export function langOf(path, base = "") {
  const own = isGerman(base) ? "de" : isEnglish(base) ? "en" : "nl";
  return prefixOf(path) ?? own;
}

/** "/de/kennis" as "/kennis". */
export function barePath(path) {
  return prefixOf(path) ? path.slice(3) || "/" : path;
}
