import type { Clause } from "~/components/Clauses";
import type { LegalText } from "~/content/legal/legal-text";
import { MCP_URL, McpAddress } from "~/components/Mcp";

const TOOLS = [
  [
    "get_rain",
    "regen op een plek: per vijf minuten voor de komende twee uur, daarna per uur",
  ],
  ["get_rain_in_cities", "regen in 56 steden, om plaatsen te vergelijken"],
  [
    "get_current_weather",
    "de laatste metingen van het dichtstbijzijnde station",
  ],
  ["get_daily_forecast", "de verwachting per dag, acht dagen vooruit"],
  ["get_hourly_forecast", "de verwachting per uur, tot acht dagen vooruit"],
] as const;

const PAGE_TOOLS = [
  ["find_place", "de coördinaten van een plaats zoeken op naam"],
  [
    "show_place_on_radar",
    "een plaats op de regenradar tonen, op de radarpagina",
  ],
] as const;

const ENDPOINTS = [
  ["/api/rain/52.37/4.89", "regen op een plek"],
  ["/api/rain/places", "regen in 56 steden"],
  ["/api/weather/52.37/4.89", "de laatste metingen"],
  ["/api/forecast/52.37/4.89", "de verwachting per dag"],
  ["/api/forecast/52.37/4.89/hourly", "de verwachting per uur"],
] as const;

const CLAUSES: Clause[] = [
  {
    title: "MCP-server",
    body: (
      <>
        <p>
          Met MCP (Model Context Protocol) haalt een AI-app zelf gegevens op. De
          MCP-server van OpenWeer geeft het weer voor elke plek in Nederland,
          België, Duitsland en het Verenigd Koninkrijk. Hij is gratis, je hebt
          geen account of sleutel nodig, en hij kan alleen lezen. Dit is het
          adres:
        </p>
        <McpAddress />
      </>
    ),
  },
  {
    title: "Koppelen",
    body: (
      <>
        <ul>
          <li>
            <strong>Claude:</strong> open in de instellingen <em>Connectors</em>
            , voeg een eigen connector (custom connector) toe en plak het adres.
          </li>
          <li>
            <strong>Claude Code:</strong> voer dit uit in je terminal:{" "}
            <code className="[overflow-wrap:anywhere]">
              claude mcp add --transport http openweer {MCP_URL}
            </code>
          </li>
          <li>
            <strong>Andere apps:</strong> voeg een externe MCP-server toe met
            dit adres. Kies <em>Streamable HTTP</em> als de app naar het type
            vraagt, en geen inlog.
          </li>
        </ul>
        <p>
          Vraag daarna bijvoorbeeld: &ldquo;Kan ik om vijf uur droog naar huis
          fietsen in Utrecht?&rdquo;
        </p>
      </>
    ),
  },
  {
    title: "Tools",
    body: (
      <ul>
        {TOOLS.map(([name, what]) => (
          <li key={name}>
            <code>{name}</code>: {what}.
          </li>
        ))}
      </ul>
    ),
  },
  {
    title: "WebMCP",
    body: (
      <>
        <p>
          Gebruik je een AI-agent in je browser? Dan hoef je niets te koppelen.
          Met WebMCP biedt deze website de agent dezelfde tools aan, en nog
          twee:
        </p>
        <ul>
          {PAGE_TOOLS.map(([name, what]) => (
            <li key={name}>
              <code>{name}</code>: {what}.
            </li>
          ))}
        </ul>
        <p>
          WebMCP is nieuw en nog in ontwikkeling. Het werkt alleen in browsers
          die het ondersteunen.
        </p>
      </>
    ),
  },
  {
    title: "API",
    body: (
      <>
        <p>
          Dezelfde gegevens zijn als JSON op te halen, met de breedtegraad en
          lengtegraad in het adres. Deze voorbeelden zijn voor Amsterdam:
        </p>
        <ul>
          {ENDPOINTS.map(([path, what]) => (
            <li key={path}>
              <a href={path}>
                <code className="[overflow-wrap:anywhere]">{path}</code>
              </a>
              : {what}.
            </li>
          ))}
        </ul>
        <p>
          De volledige beschrijving staat in{" "}
          <a href="/api/openapi.json">
            <code>/api/openapi.json</code>
          </a>
          .
        </p>
      </>
    ),
  },
  {
    title: "Afspraken",
    body: (
      <ul>
        <li>
          Noem het KNMI, en voor Duitsland ook de DWD, als bron
          (CC&nbsp;BY&nbsp;4.0) als je de gegevens deelt. Voor het Verenigd
          Koninkrijk is dat het Met Office (CC&nbsp;BY-SA&nbsp;4.0).
        </li>
        <li>
          Bedoeld voor persoonlijk en niet-commercieel gebruik, zie de{" "}
          <a href="/terms">voorwaarden</a>. Bij te veel verzoeken achter elkaar
          krijg je even geen antwoord.
        </li>
        <li>
          Alleen voor Nederland, België, Duitsland en het Verenigd Koninkrijk.
          Metingen komen van het dichtstbijzijnde weerstation van het KNMI, de
          DWD of het Met Office, tot 75 kilometer ver. In een deel van België
          zijn er daarom geen metingen. Kijk voor waarschuwingen altijd op{" "}
          <a
            href="https://www.knmi.nl/nederland-nu/weer/waarschuwingen"
            target="_blank"
            rel="noopener noreferrer"
          >
            knmi.nl
          </a>{" "}
          , voor België op{" "}
          <a
            href="https://www.meteo.be/nl"
            target="_blank"
            rel="noopener noreferrer"
          >
            meteo.be
          </a>
          , voor Duitsland op{" "}
          <a
            href="https://www.dwd.de"
            target="_blank"
            rel="noopener noreferrer"
          >
            dwd.de
          </a>{" "}
          en voor het Verenigd Koninkrijk op{" "}
          <a
            href="https://www.metoffice.gov.uk/weather/warnings-and-advice/uk-warnings"
            target="_blank"
            rel="noopener noreferrer"
          >
            metoffice.gov.uk
          </a>
          .
        </li>
      </ul>
    ),
  },
  {
    title: "English summary",
    body: (
      <p>
        OpenWeer has a free, read-only MCP server for the weather in the
        Netherlands, Belgium, Germany and the UK: rain radar, current
        measurements and forecasts. No account or key needed. Add{" "}
        <code className="[overflow-wrap:anywhere]">{MCP_URL}</code> to your AI
        app as a remote MCP server (Streamable HTTP, no authentication). The
        same data is available as JSON. Meant for personal, non-commercial use;
        credit KNMI and DWD (CC&nbsp;BY&nbsp;4.0), and for the UK the Met Office
        (CC&nbsp;BY-SA&nbsp;4.0), when you share it.
      </p>
    ),
  },
];

export const nl: LegalText = {
  meta: {
    title: "Weer-API en MCP-server voor Nederland | OpenWeer",
    description:
      "Koppel het Nederlandse weer aan je AI-app met de gratis MCP-server van OpenWeer, of gebruik de open API. Zonder account en zonder sleutel.",
  },
  title: "Docs.",
  lead: "Het weer in je AI-app of je eigen project. Gratis, zonder account.",
  clauses: CLAUSES,
};
