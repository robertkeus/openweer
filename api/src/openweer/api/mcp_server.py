"""POST /api/mcp — the weather as tools for AI assistants (Model Context Protocol).

Free, public and read-only, like the rest of the API. Every tool calls the route
function the website uses, so an assistant and the site give the same answer.
Times go out in Dutch local time: a model that converts UTC itself gets it wrong.
"""

from __future__ import annotations

from collections.abc import Callable, Iterator
from contextlib import contextmanager
from datetime import UTC, datetime, timedelta
from typing import Annotated
from zoneinfo import ZoneInfo

from fastapi import HTTPException, Response
from mcp.server.mcpserver import MCPServer
from mcp.server.mcpserver.exceptions import ToolError
from mcp.server.transport_security import TransportSecuritySettings
from mcp.types import ToolAnnotations
from pydantic import BaseModel, Field
from starlette.routing import BaseRoute

from openweer import __version__
from openweer.api._bbox import (
    COVER_LAT_MAX,
    COVER_LAT_MIN,
    COVER_LON_MAX,
    COVER_LON_MIN,
    require_covered,
    time_zone,
)
from openweer.api.dependencies import AppState
from openweer.api.routes import forecast, forecast_hourly, rain, rain_places, weather
from openweer.api.routes._chat_prompt import (
    ChatRainSample,
    CityRainSummary,
    summarise_city_samples,
)

MCP_PATH = "/api/mcp"

_AMSTERDAM_TZ = ZoneInfo("Europe/Amsterdam")
_NOWCAST_MINUTES = 120
_MAX_HOURS = 192
_MAX_BODY_BYTES = 64 * 1024

_INSTRUCTIONS = (
    "Weather for the Netherlands, Belgium, Germany and the United Kingdom only, from open "
    "data of KNMI, DWD and the Met Office. Tools take the coordinates of a place, so look "
    "up or estimate those first. All times are local time at that place. Name the source "
    "when you share the data: KNMI, for Germany also DWD (both CC BY 4.0), and for the "
    "United Kingdom the Met Office (CC BY-SA 4.0). "
    "For safety decisions, refer people to the official warnings: knmi.nl for the "
    "Netherlands, meteo.be for Belgium, dwd.de for Germany, "
    "metoffice.gov.uk for the United Kingdom."
)

Lat = Annotated[
    float, Field(ge=COVER_LAT_MIN, le=COVER_LAT_MAX, description="Latitude, e.g. 52.37")
]
Lon = Annotated[
    float, Field(ge=COVER_LON_MIN, le=COVER_LON_MAX, description="Longitude, e.g. 4.89")
]


class RainAt(BaseModel):
    time: datetime
    mm_per_h: float


class RainForecast(BaseModel):
    radar_at: datetime
    next_two_hours: list[RainAt] = Field(description="Radar forecast, every 5 minutes")
    later: list[RainAt] = Field(description="Weather model, every hour")


class CitiesRain(BaseModel):
    radar_at: datetime
    cities: list[CityRainSummary]


def build_mcp(state: Callable[[], AppState]) -> MCPServer:
    """The server with its tools. `state` is read per call: it exists after startup."""
    mcp = MCPServer(
        name="openweer",
        title="OpenWeer",
        version=__version__,
        website_url="https://openweer.nl",
        instructions=_INSTRUCTIONS,
        log_level=None,  # leaves logging to openweer._logging
        subscriptions=False,  # nothing changes, so no streams to keep open
    )
    read_only = ToolAnnotations(read_only_hint=True)

    @mcp.tool(title="Rain at a place", annotations=read_only)
    async def get_rain(lat: Lat, lon: Lon) -> RainForecast:
        """Rain at a place in one of the four countries: every 5 minutes for the next 2 hours
        from the radar, then every hour for about a day. An empty
        `later` means unknown, not dry: use the forecast per hour then. Below
        0.1 mm per hour counts as dry."""
        with _tool_errors():
            require_covered(lat, lon)
            result = await rain.rain(state(), Response(), lat, lon)
        ahead = [s for s in result.samples if s.minutes_ahead >= 0]
        zone = time_zone(lat, lon)
        return RainForecast(
            radar_at=_local(result.analysis_at, zone),
            next_two_hours=[
                _rain_at(s, zone) for s in ahead if s.minutes_ahead <= _NOWCAST_MINUTES
            ],
            later=[_rain_at(s, zone) for s in ahead if s.minutes_ahead > _NOWCAST_MINUTES],
        )

    @mcp.tool(title="Rain in the big cities", annotations=read_only)
    async def get_rain_in_cities() -> CitiesRain:
        """Rain over the next 2 hours in 56 cities in the Netherlands, Belgium, Germany and
        the United Kingdom: the peak in mm per hour and the total in mm. Use it to compare
        places or to find out where it stays dry."""
        with _tool_errors():
            result = await rain_places.rain_places(state(), Response())
        return CitiesRain(
            radar_at=_local(result.analysis_at),
            cities=[
                summarise_city_samples(
                    p.name, [ChatRainSample(**s.model_dump()) for s in p.samples]
                )
                for p in result.places
            ],
        )

    @mcp.tool(title="Current weather", annotations=read_only)
    async def get_current_weather(lat: Lat, lon: Lon) -> weather.WeatherResponse:
        """The latest measurements from the weather station nearest to a place: temperature,
        wind, humidity, pressure, rainfall, clouds and visibility. The answer names the
        station, how far away it is, and its owner: KNMI in the Netherlands, DWD in
        Germany or the Met Office in the United Kingdom. Far from all of them, as in the
        south of Belgium, this gives an error."""
        with _tool_errors():
            require_covered(lat, lon)
            result = await weather.weather(state(), lat, lon)
        current = result.current
        observed_at = _local(current.observed_at, time_zone(lat, lon))
        return result.model_copy(
            update={
                "current": current.model_copy(update={"observed_at": observed_at})
            }
        )

    @mcp.tool(title="Forecast per day", annotations=read_only)
    async def get_daily_forecast(lat: Lat, lon: Lon) -> forecast.ForecastResponse:
        """The forecast per day for a place in one of the four countries, for 8 days
        starting today. `weather_code` is a WMO code."""
        with _tool_errors():
            require_covered(lat, lon)
            return await forecast.forecast(lat, lon)

    @mcp.tool(title="Forecast per hour", annotations=read_only)
    async def get_hourly_forecast(
        lat: Lat,
        lon: Lon,
        hours: Annotated[
            int, Field(ge=1, le=_MAX_HOURS, description="How many hours, from the current one")
        ] = 24,
    ) -> forecast_hourly.HourlyForecastResponse:
        """The forecast per hour for a place in one of the four countries, starting
        with the current hour. `weather_code` is a WMO code. For a whole week, the forecast per
        day is much shorter."""
        with _tool_errors():
            require_covered(lat, lon)
            result = await forecast_hourly.forecast_hourly(lat, lon)
        since = datetime.now(UTC) - timedelta(hours=1)
        ahead = [h for h in result.hours if h.time > since]
        return result.model_copy(update={"hours": ahead[:hours]})

    return mcp


def mcp_routes(mcp: MCPServer) -> list[BaseRoute]:
    """The HTTP side. Each POST stands alone, so there are no sessions to keep."""
    return mcp.streamable_http_app(
        streamable_http_path=MCP_PATH,
        json_response=True,
        stateless_http=True,
        max_request_body_size=_MAX_BODY_BYTES,
        # Guards servers on someone's own computer. This one is public and has no login.
        transport_security=TransportSecuritySettings(enable_dns_rebinding_protection=False),
    ).routes


@contextmanager
def _tool_errors() -> Iterator[None]:
    """Pass on what a route would tell a visitor. The SDK hides anything else."""
    try:
        yield
    except HTTPException as exc:
        raise ToolError(exc.detail) from exc


def _rain_at(sample: rain.RainSampleOut, zone: ZoneInfo) -> RainAt:
    return RainAt(time=_local(sample.valid_at, zone), mm_per_h=round(sample.mm_per_h, 2))


def _local(moment: datetime, zone: ZoneInfo = _AMSTERDAM_TZ) -> datetime:
    return moment.astimezone(zone)
