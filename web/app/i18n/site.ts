/**
 * Four websites, one server: openweer.nl, openweer.be for Belgium in Dutch and
 * French, openregenradar.de in German and openrainradar.com in English. A page has
 * one home address; the other sites link to it there. "copy" is any other host,
 * such as localhost: it serves every page itself.
 */

import { type Country, isBelgianPlace } from "~/lib/locations";
import { DEFAULT_LANG, type Lang } from "./languages";
import { langOf, localePath } from "./paths";

export type Site = Country | "copy";
type Home = Exclude<Site, "copy">;

export const ORIGIN: Readonly<Record<Home, string>> = {
  nl: "https://openweer.nl",
  be: "https://openweer.be",
  de: "https://openregenradar.de",
  gb: "https://openrainradar.com",
};

const SITE_OF_HOST: ReadonlyMap<string, Site> = new Map([
  ["openweer.nl", "nl"],
  ["www.openweer.nl", "nl"],
  ["openweer.be", "be"],
  ["www.openweer.be", "be"],
  ["openregenradar.de", "de"],
  ["www.openregenradar.de", "de"],
  ["openrainradar.com", "gb"],
  ["www.openrainradar.com", "gb"],
  // To try the other sites on your own computer.
  ["be.localhost", "be"],
  ["de.localhost", "de"],
  ["en.localhost", "gb"],
]);

export function siteOf(hostname: string): Site {
  return SITE_OF_HOST.get(hostname.toLowerCase()) ?? "copy";
}

const OWN_LANG: Partial<Record<Site, Lang>> = { de: "de", gb: "en" };

/** The language that has no prefix in the addresses of a site. */
function ownLangOf(site: Site): Lang {
  return OWN_LANG[site] ?? DEFAULT_LANG;
}

/** The language of an address on a site: "/" is German on openregenradar.de. */
export function langOn(site: Site, pathname: string): Lang {
  return langOf(pathname, ownLangOf(site));
}

/** The language a loader has to answer in. */
export function langOfRequest(request: Request): Lang {
  const { hostname, pathname } = new URL(request.url);
  return langOn(siteOf(hostname), pathname);
}

interface PageArgs {
  location: { pathname: string };
  /** The first match is the root route, whose loader knows the site. */
  matches: readonly ({ loaderData?: unknown } | undefined)[];
}

/** The language of the page a meta function writes about. */
export function langOfPage({ location, matches }: PageArgs): Lang {
  const root = matches[0]?.loaderData as { site?: Site } | undefined;
  return langOn(root?.site ?? "copy", location.pathname);
}

/** The pages that openweer.be has a Dutch version of its own of. */
export function hasBelgianVersion(path: string): boolean {
  return path === "/" || path === "/evenementen";
}

/**
 * The site a page belongs to. In Dutch there are two to choose from. The path
 * says which for a city; an event's doesn't, so there `site` is its country's.
 */
function homeOf(lang: Lang, path: string, site: Site): Home {
  if (lang === "fr") return "be";
  if (lang === "de") return "de";
  if (lang === "en") return "gb";
  const page = path.replace(/[?#].*$/, "");
  const choosesSite = hasBelgianVersion(page) || page.startsWith("/evenement/");
  const belgian = choosesSite ? site === "be" : isBelgianPlace(page);
  return belgian ? "be" : "nl";
}

/** The home address of a page, for search engines and for links between the sites. */
export function pageUrl(lang: Lang, path: string, site: Site = "nl"): string {
  const home = homeOf(lang, path, site);
  return ORIGIN[home] + localePath(lang, path, ownLangOf(home));
}

/**
 * Whether a visitor of this site reads the page here. All Dutch pages are on
 * openweer.be too, so a Belgian reader never has to leave it.
 */
export function isServedOn(site: Site, lang: Lang, path: string): boolean {
  return (
    site === "copy" ||
    homeOf(lang, path, site) === site ||
    (site === "be" && lang === "nl")
  );
}

/** What a link to a page points at, seen from this site. */
export function hrefOn(site: Site, lang: Lang, path: string): string {
  return isServedOn(site, lang, path)
    ? localePath(lang, path, ownLangOf(site))
    : pageUrl(lang, path, site);
}

/**
 * The country whose cities come first. French is there for Belgium. English is
 * for everyone who reads it, but most of them live in the UK.
 */
export function countryOf(site: Site, lang: Lang): Country {
  if (lang === "de") return "de";
  if (lang === "en") return "gb";
  return site === "be" || lang === "fr" ? "be" : "nl";
}
