import type { LegalText } from "~/content/legal/legal-text";
import { MCP_URL, McpAddress } from "~/components/Mcp";
import { Link } from "~/i18n/Link";

const TOOLS = [
  [
    "get_rain",
    "Regen an einem Ort: alle fünf Minuten für die nächsten zwei Stunden, danach pro Stunde",
  ],
  ["get_rain_in_cities", "Regen in 56 Städten, um Orte zu vergleichen"],
  ["get_current_weather", "die letzten Messwerte der nächsten Station"],
  ["get_daily_forecast", "die Vorhersage pro Tag, acht Tage voraus"],
  ["get_hourly_forecast", "die Vorhersage pro Stunde, bis zu acht Tage voraus"],
] as const;

const PAGE_TOOLS = [
  ["find_place", "die Koordinaten eines Ortes über seinen Namen finden"],
  [
    "show_place_on_radar",
    "einen Ort auf dem Regenradar zeigen, auf der Radarseite",
  ],
] as const;

const ENDPOINTS = [
  ["/api/rain/52.37/4.89", "Regen an einem Ort"],
  ["/api/rain/places", "Regen in 56 Städten"],
  ["/api/weather/52.37/4.89", "die letzten Messwerte"],
  ["/api/forecast/52.37/4.89", "die Vorhersage pro Tag"],
  ["/api/forecast/52.37/4.89/hourly", "die Vorhersage pro Stunde"],
] as const;

export const de: LegalText = {
  meta: {
    title: "Wetter-API und MCP-Server für dein Projekt | OpenRegenradar",
    description:
      "Das Wetter in Deutschland, Belgien, den Niederlanden und Großbritannien in deiner KI-App: kostenloser MCP-Server oder offene API. Ohne Konto und Schlüssel.",
  },
  title: "Docs.",
  lead: "Das Wetter in deiner KI-App oder deinem eigenen Projekt. Gratis, ohne Konto.",
  clauses: [
    {
      title: "MCP-Server",
      body: (
        <>
          <p>
            Mit MCP (Model Context Protocol) holt sich eine KI-App selbst Daten.
            Der MCP-Server von OpenRegenradar liefert das Wetter für jeden Ort
            in den Niederlanden, Belgien, Deutschland und Großbritannien. Er ist
            gratis, du brauchst weder Konto noch Schlüssel, und er kann nur
            lesen. Das ist die Adresse:
          </p>
          <McpAddress />
        </>
      ),
    },
    {
      title: "Verbinden",
      body: (
        <>
          <ul>
            <li>
              <strong>Claude:</strong> Öffne in den Einstellungen{" "}
              <em>Konnektoren</em>, füge einen eigenen Konnektor hinzu und füge
              die Adresse ein.
            </li>
            <li>
              <strong>Claude Code:</strong> Führ das in deinem Terminal aus:{" "}
              <code className="[overflow-wrap:anywhere]">
                claude mcp add --transport http openweer {MCP_URL}
              </code>
            </li>
            <li>
              <strong>Andere Apps:</strong> Füge einen externen MCP-Server mit
              dieser Adresse hinzu. Wähle <em>Streamable HTTP</em>, wenn die App
              nach dem Typ fragt, und keine Anmeldung.
            </li>
          </ul>
          <p>
            Frag danach zum Beispiel: „Komme ich um fünf Uhr in Utrecht trocken
            mit dem Rad nach Hause?“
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
            Nutzt du einen KI-Agenten in deinem Browser? Dann musst du nichts
            verbinden. Mit WebMCP bietet diese Website dem Agenten dieselben
            Tools an, und zwei weitere:
          </p>
          <ul>
            {PAGE_TOOLS.map(([name, what]) => (
              <li key={name}>
                <code>{name}</code>: {what}.
              </li>
            ))}
          </ul>
          <p>
            WebMCP ist neu und noch in Entwicklung. Es funktioniert nur in
            Browsern, die es unterstützen.
          </p>
        </>
      ),
    },
    {
      title: "API",
      body: (
        <>
          <p>
            Dieselben Daten gibt es auch als JSON, mit Breitengrad und
            Längengrad in der Adresse. Diese Beispiele sind für Amsterdam:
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
            Die vollständige Beschreibung steht in{" "}
            <a href="/api/openapi.json">
              <code>/api/openapi.json</code>
            </a>
            .
          </p>
        </>
      ),
    },
    {
      title: "Bedingungen",
      body: (
        <ul>
          <li>
            Nenne das KNMI und für Deutschland auch den DWD als Quelle
            (CC&nbsp;BY&nbsp;4.0), wenn du die Daten weitergibst. Für
            Großbritannien ist das der Met Office (CC&nbsp;BY-SA&nbsp;4.0).
          </li>
          <li>
            Für die persönliche und nicht kommerzielle Nutzung gedacht, siehe{" "}
            <Link to="/terms">Nutzungsbedingungen</Link>. Bei zu vielen Anfragen
            hintereinander bekommst du kurz keine Antwort.
          </li>
          <li>
            Nur für die Niederlande, Belgien, Deutschland und Großbritannien.
            Messwerte kommen von der nächsten Wetterstation des KNMI, des DWD
            oder des Met Office, bis zu 75 Kilometer entfernt. In einem Teil
            Belgiens gibt es deshalb keine Messwerte. Warnungen findest du immer
            auf{" "}
            <a
              href="https://www.knmi.nl/nederland-nu/weer/waarschuwingen"
              target="_blank"
              rel="noopener noreferrer"
            >
              knmi.nl
            </a>
            , für Belgien auf{" "}
            <a
              href="https://www.meteo.be/de"
              target="_blank"
              rel="noopener noreferrer"
            >
              meteo.be
            </a>
            , für Deutschland auf{" "}
            <a
              href="https://www.dwd.de"
              target="_blank"
              rel="noopener noreferrer"
            >
              dwd.de
            </a>{" "}
            und für Großbritannien auf{" "}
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
  ],
};
