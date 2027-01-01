/** Resource route: GET /manifest.webmanifest — the site as an app on a phone. */

import type { Route } from "./+types/manifest[.]webmanifest";
import { SITE_NAME } from "~/i18n/languages";
import { langOfRequest } from "~/i18n/site";
import { siteTexts } from "~/i18n/texts/site";

const icon = (size: number) => ({
  src: `/icon-${size}.png`,
  sizes: `${size}x${size}`,
  type: "image/png",
  purpose: "any maskable",
});

export function loader({ request }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  const manifest = {
    name: SITE_NAME[lang],
    short_name: SITE_NAME[lang],
    description: siteTexts[lang].description,
    lang,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [icon(192), icon(512)],
  };
  return new Response(JSON.stringify(manifest), {
    headers: {
      "Content-Type": "application/manifest+json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
