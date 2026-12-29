/** The live knowledge base. An article that isn't listed here isn't published. */

import type { Article } from "./article";
import { broeikaseffect } from "./broeikaseffect";
import { codeGeelOranjeRood } from "./code-geel-oranje-rood";
import { hittegolf } from "./hittegolf";
import { ijzel } from "./ijzel";
import { klimaatNederland } from "./klimaat-nederland";
import { klimaatveranderingNederland } from "./klimaatverandering-nederland";
import { onweer } from "./onweer";
import { regenradar } from "./regenradar";
import { windkracht } from "./windkracht";
import { zeespiegelstijgingNederland } from "./zeespiegelstijging-nederland";

export const ARTICLES: readonly Article[] = [
  klimaatNederland,
  klimaatveranderingNederland,
  broeikaseffect,
  zeespiegelstijgingNederland,
  hittegolf,
  onweer,
  ijzel,
  codeGeelOranjeRood,
  windkracht,
  regenradar,
];

/** Changes when a term does; the sitemap and the page show it. */
export const GLOSSARY_UPDATED = "2026-12-29";

export function findArticle(slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}

/** The newest change of all articles, as yyyy-MM-dd. */
export function lastUpdated(): string {
  return ARTICLES.map((a) => a.updated)
    .concat(GLOSSARY_UPDATED)
    .reduce((a, b) => (a > b ? a : b));
}
