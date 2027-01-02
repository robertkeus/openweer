import type { LegalText } from "~/content/legal/legal-text";
import { MCP_URL, McpAddress } from "~/components/Mcp";
import { Link } from "~/i18n/Link";

const TOOLS = [
  [
    "get_rain",
    "rain in a place: every five minutes for the next two hours, then per hour",
  ],
  ["get_rain_in_cities", "rain in 56 cities, to compare places"],
  ["get_current_weather", "the latest measurements from the nearest station"],
  ["get_daily_forecast", "the forecast per day, eight days ahead"],
  ["get_hourly_forecast", "the forecast per hour, up to eight days ahead"],
] as const;

const PAGE_TOOLS = [
  ["find_place", "find the coordinates of a place by its name"],
  ["show_place_on_radar", "show a place on the rain radar, on the radar page"],
] as const;

const ENDPOINTS = [
  ["/api/rain/52.37/4.89", "rain in a place"],
  ["/api/rain/places", "rain in 56 cities"],
  ["/api/weather/52.37/4.89", "the latest measurements"],
  ["/api/forecast/52.37/4.89", "the forecast per day"],
  ["/api/forecast/52.37/4.89/hourly", "the forecast per hour"],
] as const;

export const en: LegalText = {
  meta: {
    title: "Free UK weather API and MCP server | OpenRainRadar",
    description:
      "Live weather for the UK, the Netherlands, Belgium and Germany in your AI app, with a free MCP server. Or use the open API. No account and no key.",
  },
  title: "Docs.",
  lead: "The weather in your AI app or your own project. Free, no account.",
  clauses: [
    {
      title: "MCP server",
      body: (
        <>
          <p>
            With MCP (Model Context Protocol) an AI app fetches data by itself.
            OpenRainRadar’s MCP server gives the weather for any place in the
            Netherlands, Belgium, Germany and the UK. It is free, you don’t need
            an account or key, and it can only read. This is the address:
          </p>
          <McpAddress />
        </>
      ),
    },
    {
      title: "Connecting",
      body: (
        <>
          <ul>
            <li>
              <strong>Claude:</strong> open <em>Connectors</em> in the settings,
              add a custom connector and paste the address.
            </li>
            <li>
              <strong>Claude Code:</strong> run this in your terminal:{" "}
              <code className="[overflow-wrap:anywhere]">
                claude mcp add --transport http openweer {MCP_URL}
              </code>
            </li>
            <li>
              <strong>Other apps:</strong> add a remote MCP server with this
              address. Choose <em>Streamable HTTP</em> if the app asks for the
              type, and no authentication.
            </li>
          </ul>
          <p>
            Then ask something like: “Can I cycle home in Utrecht at five
            without getting wet?”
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
            Do you use an AI agent in your browser? Then there is nothing to
            connect. With WebMCP this website offers the agent the same tools,
            and two more:
          </p>
          <ul>
            {PAGE_TOOLS.map(([name, what]) => (
              <li key={name}>
                <code>{name}</code>: {what}.
              </li>
            ))}
          </ul>
          <p>
            WebMCP is new and still being developed. It only works in browsers
            that support it.
          </p>
        </>
      ),
    },
    {
      title: "API",
      body: (
        <>
          <p>
            You can fetch the same data as JSON, with the latitude and longitude
            in the address. These examples are for Amsterdam:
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
            The full description is in{" "}
            <a href="/api/openapi.json">
              <code>/api/openapi.json</code>
            </a>
            .
          </p>
        </>
      ),
    },
    {
      title: "Conditions",
      body: (
        <ul>
          <li>
            Credit KNMI, and for Germany also DWD, as the source
            (CC&nbsp;BY&nbsp;4.0) when you share the data. For the UK that is
            the Met Office (CC&nbsp;BY-SA&nbsp;4.0).
          </li>
          <li>
            Meant for personal and non-commercial use, see the{" "}
            <Link to="/terms">terms</Link>. If you send too many requests in a
            row, you won’t get an answer for a moment.
          </li>
          <li>
            Only for the Netherlands, Belgium, Germany and the UK. Measurements
            come from the nearest KNMI, DWD or Met Office weather station, up to
            75 kilometres away. That is why part of Belgium has no measurements.
            For warnings, always check{" "}
            <a
              href="https://www.knmi.nl/nederland-nu/weer/waarschuwingen"
              target="_blank"
              rel="noopener noreferrer"
            >
              knmi.nl
            </a>
            , for Belgium{" "}
            <a
              href="https://www.meteo.be/en"
              target="_blank"
              rel="noopener noreferrer"
            >
              meteo.be
            </a>
            , for Germany{" "}
            <a
              href="https://www.dwd.de"
              target="_blank"
              rel="noopener noreferrer"
            >
              dwd.de
            </a>{" "}
            and for the UK{" "}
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
