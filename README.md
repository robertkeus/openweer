# OpenWeer

> An open weather platform for the Netherlands, built on KNMI open data.

[openweer.nl](https://openweer.nl) — animated rain radar, per-location 2-hour minute-by-minute rain forecast, current observations, and short-range hourly forecast extending to ~48 hours via HARMONIE-AROME.

Inspired by popular rain radar companies, OpenWeer is powered by the [KNMI Open Data Platform](https://dataplatform.knmi.nl/) (CC-BY-4.0). It also covers Belgium and Germany; where KNMI's radar ends, the rain comes from the [open radar data of the Deutscher Wetterdienst](https://opendata.dwd.de/weather/radar/composite/rv/) (DWD, CC-BY-4.0), along with DWD's forecast model ICON-D2 and its weather stations. In the United Kingdom the radar, the forecast model UKV and the weather stations are the [Met Office's](https://www.metoffice.gov.uk/services/data) (CC-BY-SA-4.0); the two hours after the last radar image are OpenWeer's own estimate of where the rain is going.

## Status

🚧 **Pre-alpha.** Building publicly, in steps. See [CLAUDE.md](./CLAUDE.md) for engineering rules.

## Architecture (1 minute)

```
   KNMI MQTT  ──►  ingest worker  ──►  raw HDF5/GRIB on disk
                                              │
                                              ▼
                                       tiler worker
                                       (HDF5 → PNG XYZ tiles)
                                              │
                                              ▼
   browser  ◄──  nginx/Caddy  ◄──┬── /tiles/* (static PNG)
                                 ├── /api/*   (FastAPI)
                                 └── /        (React Router v7 SSR)
```

A single VPS, four Docker services, no database. See the [implementation plan](https://github.com/robertkeus/OpenRainRadar/issues) for milestones.

## Tech stack

| Layer | Choice |
|---|---|
| Backend | Python 3.13 · FastAPI · asyncio · httpx · aiomqtt · h5py · rasterio |
| Frontend | React Router v7 (framework mode) · MapLibre GL · Tailwind · TypeScript |
| Reverse proxy | Caddy (auto-TLS) |
| Deploy | Docker Compose on a single VPS (Hetzner / DigitalOcean) |
| iPhone and iPad | SwiftUI · MapLibre Native, see [ios/](./ios) |
| Android | Kotlin · Jetpack Compose · MapLibre Native, see [android/](./android) |

## MCP server

OpenWeer has a free, public MCP server, so AI assistants can read the weather in the Netherlands, Belgium, Germany and the UK themselves. It is read-only and needs no account or key. More at [openweer.nl/docs](https://openweer.nl/docs).

```
https://openweer.nl/api/mcp
```

- **Claude:** in the settings, open Connectors, add a custom connector and paste the address.
- **Claude Code:** `claude mcp add --transport http openweer https://openweer.nl/api/mcp`
- **Other apps:** add it as a remote MCP server (Streamable HTTP, no authentication).

| Tool | Gives |
|---|---|
| `get_rain` | rain at a place: every 5 minutes for 2 hours, then per hour for about a day |
| `get_rain_in_cities` | rain in 56 cities for the next 2 hours |
| `get_current_weather` | the latest measurements from the nearest KNMI, DWD or Met Office station |
| `get_daily_forecast` | the forecast per day, 8 days |
| `get_hourly_forecast` | the forecast per hour, up to 8 days |

The website offers the same tools to AI agents in the browser through [WebMCP](https://webmachinelearning.github.io/webmcp), plus `find_place` and `show_place_on_radar`. The code is in [web/app/lib/webmcp](./web/app/lib/webmcp). It works in browsers that support WebMCP, which is still a draft.

Meant for personal, non-commercial use. Credit KNMI and DWD (CC-BY-4.0), and for the UK the Met Office (CC-BY-SA-4.0), when you share the data.

## Quickstart

```bash
git clone git@github.com:robertkeus/OpenRainRadar.git
cd OpenRainRadar
cp .env.example .env       # edit KNMI_API_KEY
docker compose up
```

Full local-dev instructions land with [Step 6](./CLAUDE.md).

## Development

The `api/` and `web/` packages can be developed independently.

```bash
# Backend
cd api
uv sync --all-extras
uv run pytest
uv run ruff check .

# Frontend (Step 5+)
cd web
npm ci
npm run dev

# Android app, against the live API
cd android
./gradlew installDebug
```

## Attribution

Weather data © [KNMI](https://www.knmi.nl) and © [Deutscher Wetterdienst (DWD)](https://www.dwd.de) (radar, forecast model, weather stations and climate figures in Germany), both processed by OpenWeer, [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/). Climate figures of Belgian cities and measurements next to Belgian events: © [RMI](https://opendata.meteo.be), processed by OpenWeer, CC-BY-4.0. United Kingdom: © Crown copyright, [Met Office](https://www.metoffice.gov.uk), processed by OpenWeer, [CC-BY-SA-4.0](https://creativecommons.org/licenses/by-sa/4.0/); the climate figures of British cities come from its website, [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). See [DATA_LICENSE.md](./DATA_LICENSE.md).

Event data (festivals, sport and holidays in the Netherlands, Belgium, Germany and the United Kingdom, shown on `/evenement/*` pages) comes from the organisers' own sites, checked by hand and kept in [curated.json](./api/src/openweer/events/curated.json), and for the Netherlands also from [Wikidata](https://www.wikidata.org) (CC0), refreshed weekly by a research job. The weather of earlier years next to an event is measured by KNMI, DWD or, in Belgium, the RMI. How articles and events are added: [web/app/content/README.md](./web/app/content/README.md).

Base map © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, tiles © [OpenMapTiles](https://www.openmaptiles.org/), served by [OpenFreeMap](https://openfreemap.org). Fonts: Archivo, Geist Mono and Inter (SIL OFL 1.1). Icons: IBM Carbon (Apache-2.0).

OpenWeer source code is MIT-licensed. See [LICENSE](./LICENSE).
