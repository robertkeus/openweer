/** Resource route: GET /llms.txt — what this site is, for AI assistants. In Dutch. */

import { articlesIn } from "~/content/kennis.server";
import { articlePath } from "~/lib/kennis-seo";
import { SITE_URL } from "~/lib/seo";

export function loader() {
  const body = [
    "# OpenWeer",
    "> Gratis regenradar en weersverwachting voor Nederland, België, Duitsland en het Verenigd Koninkrijk. Zonder reclame en zonder account. Open source (MIT).",
    "Radar en metingen van het KNMI en, voor Duitsland, de DWD (CC BY 4.0). Voor het Verenigd Koninkrijk van het Met Office (CC BY-SA 4.0). De verwachting per dag en per uur komt via Open-Meteo en gaat tot acht dagen vooruit. OpenWeer geeft zelf geen waarschuwingen; die staan op knmi.nl, voor België op meteo.be voor Duitsland op dwd.de en voor het Verenigd Koninkrijk op metoffice.gov.uk.",
    "## Het weer van nu",
    [
      `- [Radar](${SITE_URL}/): kies je plaats in Nederland, België, Duitsland of het Verenigd Koninkrijk en bekijk de regenintensiteit in mm/u per vijf minuten voor de komende twee uur`,
      `- [Evenementen](${SITE_URL}/evenementen): het weer bij festivals, sport en feestdagen, met metingen van eerdere jaren`,
      `- [API en MCP-server](${SITE_URL}/docs): actuele gegevens ophalen, zonder sleutel. MCP-adres: ${SITE_URL}/api/mcp`,
    ].join("\n"),
    "## Kennis",
    articlesIn("nl")
      .map(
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
