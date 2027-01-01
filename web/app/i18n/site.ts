/**
 * Two websites, one server: openweer.nl, and openweer.be for Belgium in Dutch
 * and French. A page has one home address; the other site links to it there.
 * "copy" is any other host, such as localhost: it serves every page itself.
 */

import { isBelgianPlace } from "~/lib/locations";
import type { Lang } from "./languages";
import { localePath } from "./paths";

export type Site = "nl" | "be" | "copy";
type Home = Exclude<Site, "copy">;

export const ORIGIN: Readonly<Record<Home, string>> = {
  nl: "https://openweer.nl",
  be: "https://openweer.be",
};

const SITE_OF_HOST: ReadonlyMap<string, Site> = new Map([
  ["openweer.nl", "nl"],
  ["www.openweer.nl", "nl"],
  ["openweer.be", "be"],
  ["www.openweer.be", "be"],
  // To try the Belgian site on your own computer.
  ["be.localhost", "be"],
]);

export function siteOf(hostname: string): Site {
  return SITE_OF_HOST.get(hostname.toLowerCase()) ?? "copy";
}

/** The site a page belongs to. Only the Dutch radar page exists on both. */
function homeOf(lang: Lang, path: string, site: Site): Home {
  if (lang === "fr") return "be";
  if (lang !== "nl") return "nl";
  const page = path.replace(/[?#].*$/, "");
  const belgian = page === "/" ? site === "be" : isBelgianPlace(page);
  return belgian ? "be" : "nl";
}

/** The home address of a page, for search engines and for links between the sites. */
export function pageUrl(lang: Lang, path: string, site: Site = "nl"): string {
  return ORIGIN[homeOf(lang, path, site)] + localePath(lang, path);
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
    ? localePath(lang, path)
    : pageUrl(lang, path, site);
}

/** The country whose cities come first. French is there for Belgium. */
export function countryOf(site: Site, lang: Lang): "nl" | "be" {
  return site === "be" || lang === "fr" ? "be" : "nl";
}
