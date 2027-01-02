/**
 * Resource route: GET /llms.txt — what this site is, for AI assistants, in the
 * language of the site. The French one is /fr/llms.txt on openweer.be.
 */

import type { Route } from "./+types/llms[.]txt";
import { articlesIn } from "~/content/kennis.server";
import { LANGUAGE, LANGUAGES, SITE_NAME } from "~/i18n/languages";
import { countryOf, langOfRequest, pageUrl, siteOf } from "~/i18n/site";
import { knowledgeTexts } from "~/i18n/texts/knowledge";
import { llmsTexts } from "~/i18n/texts/llms";
import { siteTexts } from "~/i18n/texts/site";
import { STORES } from "~/lib/app-link";
import { articlePath, GLOSSARY_PATH } from "~/lib/kennis-seo";
import { LOCATIONS, localName } from "~/lib/locations";
import { SITE_URL } from "~/lib/seo";

export function loader({ request }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  const site = siteOf(new URL(request.url).hostname);
  const t = llmsTexts[lang];
  const { menu, footer } = siteTexts[lang];
  const url = (path: string) => pageUrl(lang, path, site);
  const home = url("/").replace(/\/$/, "");
  const body = [
    `# ${SITE_NAME[lang]}`,
    `> ${t.summary}`,
    t.sources,
    `## ${t.now}`,
    [
      `- [${menu.radar}](${url("/")}): ${t.radar}`,
      `- [${menu.events}](${url("/evenementen")}): ${t.events}`,
      `- [${footer.api}](${url("/docs")}): ${t.api} ${SITE_URL}/api/mcp`,
      `- ${t.webmcp}`,
    ].join("\n"),
    `## ${t.apps}`,
    STORES.map(({ name, href }) => `- [${name}](${href}): ${t.app}`).join("\n"),
    `## ${t.cities}`,
    LOCATIONS[countryOf(site, lang)]
      .map(
        ({ slug, name }) =>
          `- [${localName(name, lang)}](${url(`/locatie/${slug}`)})`,
      )
      .join("\n"),
    `## ${t.knowledge}`,
    articlesIn(lang)
      .map(
        (a) =>
          `- [${a.heading}](${url(articlePath(a.slug))}): ${a.description}`,
      )
      .concat(
        `- [${knowledgeTexts[lang].glossary.heading}](${url(GLOSSARY_PATH)}): ${t.glossary}`,
      )
      .join("\n"),
    `## ${t.languages}`,
    LANGUAGES.filter((other) => other !== lang)
      .map(
        (other) =>
          `- [${LANGUAGE[other].name}: ${SITE_NAME[other]}](${pageUrl(other, "/")})`,
      )
      .join("\n"),
    `## ${t.optional}`,
    `- [${t.full}](${home}/llms-full.txt)`,
  ].join("\n\n");
  return new Response(`${body}\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
