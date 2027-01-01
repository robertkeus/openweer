/** The live knowledge base. An article that isn't listed here isn't published. */

import type { Lang, Texts } from "~/i18n/languages";
import type { Article } from "./article";
import { broeikaseffect } from "./broeikaseffect";
import { codeGeelOranjeRood } from "./code-geel-oranje-rood";
import { gevoelstemperatuur } from "./gevoelstemperatuur";
import { hittegolf } from "./hittegolf";
import { ijzel } from "./ijzel";
import { klimaatNederland } from "./klimaat-nederland";
import { klimaatveranderingNederland } from "./klimaatverandering-nederland";
import { onweer } from "./onweer";
import { regenradar } from "./regenradar";
import { weerAppZonderReclame } from "./weer-app-zonder-reclame";
import { windkracht } from "./windkracht";
import { zeespiegelstijgingNederland } from "./zeespiegelstijging-nederland";

const ARTICLES: readonly Texts<Article>[] = [
  klimaatNederland,
  klimaatveranderingNederland,
  broeikaseffect,
  zeespiegelstijgingNederland,
  hittegolf,
  onweer,
  ijzel,
  codeGeelOranjeRood,
  windkracht,
  gevoelstemperatuur,
  regenradar,
  weerAppZonderReclame,
];

/** Changes when a term does; the sitemap and the page show it. */
export const GLOSSARY_UPDATED = "2026-12-29";

export function articlesIn(lang: Lang): Article[] {
  return ARTICLES.map((article) => article[lang]);
}

export function findArticle(slug: string, lang: Lang): Article | undefined {
  return articlesIn(lang).find((a) => a.slug === slug);
}

/** Read-next links, in the same order in HTML and Markdown. */
export function relatedArticles(article: Article, lang: Lang): Article[] {
  return article.related.flatMap((slug) => findArticle(slug, lang) ?? []);
}

/** The newest change of all articles, as yyyy-MM-dd. */
export function lastUpdated(): string {
  return ARTICLES.map((a) => a.nl.updated)
    .concat(GLOSSARY_UPDATED)
    .reduce((a, b) => (a > b ? a : b));
}
