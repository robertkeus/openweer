/** Resource route: GET /llms.txt — what this site is, for AI assistants. */

import { ARTICLES } from "~/content/kennis.server";
import { articlePath } from "~/lib/kennis-seo";
import { SITE_URL } from "~/lib/seo";

export function loader() {
  const body = [
    "# OpenWeer",
    "> Gratis regenradar en weersverwachting voor Nederland, op basis van open data van het KNMI. Zonder advertenties en zonder account. Open source (MIT).",
    "Weerdata: KNMI, CC BY 4.0. Verwachting per dag en per uur: Open-Meteo. OpenWeer geeft zelf geen waarschuwingen; die staan op knmi.nl.",
    "## Het weer van nu",
    [
      `- [Radar](${SITE_URL}/): regen van nu en de komende twee uur, voor elke plek in Nederland`,
      `- [Evenementen](${SITE_URL}/evenementen): het weer bij festivals, sport en feestdagen, met metingen van eerdere jaren`,
      `- [API en MCP-server](${SITE_URL}/docs): actuele gegevens ophalen, zonder sleutel. MCP-adres: ${SITE_URL}/api/mcp`,
    ].join("\n"),
    "## Kennis",
    ARTICLES.map(
      (a) =>
        `- [${a.heading}](${SITE_URL}${articlePath(a.slug)}): ${a.description}`,
    )
      .concat(
        `- [Weerbegrippen](${SITE_URL}/kennis/begrippen): weerwoorden kort uitgelegd`,
      )
      .join("\n"),
    "## Optioneel",
    `- [Alle artikelen in één bestand](${SITE_URL}/llms-full.txt)`,
  ].join("\n\n");
  return new Response(`${body}\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
