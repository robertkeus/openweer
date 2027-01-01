import {
  index,
  prefix,
  route,
  type RouteConfig,
  type RouteConfigEntry,
} from "@react-router/dev/routes";
import { DEFAULT_LANG, type Lang, LANGUAGES } from "./i18n/languages";

/** Every page once per language; a route needs its own id for that. */
function pages(lang: Lang): RouteConfigEntry[] {
  const id = (name: string) => ({ id: `${lang}/${name}` });
  return [
    index("routes/home.tsx", id("home")),
    route("locatie/:slug", "routes/locatie.tsx", id("locatie")),
    route("evenementen", "routes/evenementen.tsx", id("evenementen")),
    route("evenement/:slug", "routes/evenement.tsx", id("evenement")),
    route("kennis", "routes/kennis.tsx", id("kennis")),
    route("kennis/begrippen", "routes/kennis.begrippen.tsx", id("begrippen")),
    route("kennis/:slug", "routes/kennis.artikel.tsx", id("artikel")),
    route("docs", "routes/docs.tsx", id("docs")),
    route("privacy", "routes/privacy.tsx", id("privacy")),
    route("terms", "routes/terms.tsx", id("terms")),
  ];
}

export default [
  ...pages(DEFAULT_LANG),
  ...LANGUAGES.filter((lang) => lang !== DEFAULT_LANG).flatMap((lang) =>
    prefix(lang, pages(lang)),
  ),
  route("sitemap.xml", "routes/sitemap[.]xml.ts"),
  route("manifest.webmanifest", "routes/manifest[.]webmanifest.ts"),
  // French shares openweer.be with Dutch, so it has files of its own.
  ...["", "fr/"].flatMap((prefix) => [
    route(`${prefix}llms.txt`, "routes/llms[.]txt.ts", {
      id: `${prefix}llms`,
    }),
    route(`${prefix}llms-full.txt`, "routes/llms-full[.]txt.ts", {
      id: `${prefix}llms-full`,
    }),
  ]),
] satisfies RouteConfig;
