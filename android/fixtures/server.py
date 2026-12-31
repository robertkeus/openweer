"""A stand-in for openweer.nl with weather that is always the same: a shower
that reaches Amsterdam in 25 minutes. For developing, testing and screenshots
of the Android and iPhone apps, and of the website.

    uv run --project ../api python fixtures/server.py       (from android/)
    ./gradlew installDebug -PapiBase=http://10.0.2.2:8099   (10.0.2.2 is this Mac, seen from the emulator)

The shower is over Amsterdam. For the store pages of other countries, FIXTURE_PLACE
moves it: FIXTURE_PLACE="Berlin,52.52,13.405". A place in the United Kingdom gets
London's time, a radar image per quarter of an hour, and a Met Office station.
FIXTURE_PORT makes room for a second server beside this one.

Open http://localhost:8099/mode/<name> to switch: shower, dry, slow (five
seconds per call), silent (no new radar images) or broken (every call fails).
/live-activities shows which Live Activities the iPhone app has registered.
"""

from __future__ import annotations

import io
import json
import math
import os
import time
from datetime import UTC, datetime, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from zoneinfo import ZoneInfo

import numpy as np
from PIL import Image

PORT = int(os.environ.get("FIXTURE_PORT", "8099"))
PALETTE = [(155, 195, 241), (92, 142, 232), (31, 93, 208), (245, 213, 45), (245, 159, 45), (230, 53, 61)]
CLASS_MM = np.array([0, 0.5, 1.2, 2.4, 5.5, 11, 22])
STEPS = [0.1, 0.5, 1, 2, 5, 10]
CITIES = {
    "Amsterdam": (52.3676, 4.9041, 8.1), "Rotterdam": (51.92, 4.48, 8.4), "Den Haag": (52.07, 4.30, 8.6),
    "Utrecht": (52.09, 5.12, 7.6), "Eindhoven": (51.44, 5.48, 7.2), "Groningen": (53.22, 6.57, 6.1),
    "Maastricht": (50.85, 5.69, 6.8), "Arnhem": (51.98, 5.91, 6.9), "Tilburg": (51.55, 5.09, 7.4),
    "Leeuwarden": (53.20, 5.79, 6.4), "Middelburg": (51.50, 3.61, 8.9), "Enschede": (52.22, 6.89, 5.8),
}  # fmt: skip

# The design's shower over the coast, in cells of 4 km; see design/map.
outline = Path(__file__).parent.parent / "app/src/main/assets/outline.json"
levels = np.array([[int(c) for c in row] for row in json.loads(outline.read_text())["shower"]])
FIELD = CLASS_MM[levels]
for axis in (0, 1, 0, 1):  # soft edges, so the rain swells and fades
    FIELD = (np.roll(FIELD, 1, axis) + 2 * FIELD + np.roll(FIELD, -1, axis)) / 4
KM = 111.32 * math.cos(math.radians(52.2))
mode = "shower"
PLACE, LAT, LON = os.environ.get("FIXTURE_PLACE", "Amsterdam,52.3676,4.9041").split(",")
EAST = float(LON) - 4.9041  # how far the shower moves with the place, in degrees
live_activities: dict[str, dict] = {}  # push token -> place, as the iPhone app registers them


def mercator(lat: np.ndarray | float) -> np.ndarray:
    return np.degrees(np.log(np.tan(np.pi / 4 + np.radians(lat) / 2)))


NORTH = mercator(float(LAT)) - mercator(52.3676)


def rain(lat, lon, minutes: float) -> np.ndarray:
    """mm/h, that many minutes from now. The shower moves east at 30 km/h."""
    if mode == "dry":
        return np.zeros(np.broadcast(lat, lon).shape)
    x = (np.asarray(lon) - EAST - 1.55) * KM - 2.5 - 0.5 * minutes
    y = (mercator(54.15) + NORTH - mercator(lat)) * KM
    row, column = (y // 4).astype(int), (x // 4).astype(int)
    inside = (row >= 0) & (row < FIELD.shape[0]) & (column >= 0) & (column < FIELD.shape[1])
    mm = FIELD[np.clip(row, 0, FIELD.shape[0] - 1), np.clip(column, 0, FIELD.shape[1] - 1)]
    return np.where(inside & (mm >= 0.1), mm, 0)


def now() -> datetime:
    at = datetime.now(UTC).replace(second=0, microsecond=0)
    return at - timedelta(minutes=at.minute % 5)


def iso(at: datetime) -> str:
    return at.strftime("%Y-%m-%dT%H:%M:%SZ")


def is_british(lat: float, lon: float) -> bool:
    return 49.8 <= lat <= 60.9 and -8.7 <= lon < 2.4


def zone(lat: float, lon: float) -> ZoneInfo:
    return ZoneInfo("Europe/London" if is_british(lat, lon) else "Europe/Amsterdam")


def frames() -> list[dict]:
    start = now() - timedelta(hours=3 if mode == "silent" else 0)
    radar = [(start + timedelta(minutes=5 * i), "observed" if i <= 0 else "nowcast") for i in range(-24, 25)]
    hour = start.replace(minute=0) + timedelta(hours=3)
    hourly = [(hour + timedelta(hours=i), "hourly") for i in range(24)]
    return [
        {"id": at.strftime("%Y%m%dT%H%MZ"), "ts": iso(at), "kind": kind, "cadence_minutes": 60 if kind == "hourly" else 5, "max_zoom": 10}
        for at, kind in radar + hourly
    ]


def samples(lat: float, lon: float) -> list[dict]:
    ahead = [*range(-120, 0, 15 if is_british(lat, lon) else 5), *range(0, 121, 5), *range(180, 1441, 60)]
    return [
        {"minutes_ahead": m, "mm_per_h": round(float(rain(lat, lon, m)), 2), "valid_at": iso(now() + timedelta(minutes=m))}
        for m in ahead
    ]


def tile(frame: str, z: int, x: int, y: int) -> bytes | None:
    at = datetime.strptime(frame, "%Y%m%dT%H%MZ").replace(tzinfo=UTC)
    side = 360 / 2**z
    step = (np.arange(32) + 0.5) / 32
    lon = (x + step) * side - 180
    lat = np.degrees(2 * np.arctan(np.exp(np.radians(180 - (y + step) * side))) - np.pi / 2)
    mm = rain(lat[:, None], lon[None, :], (at - now()).total_seconds() / 60)
    classes = np.searchsorted(STEPS, mm, side="right")
    if not classes.any():
        return None
    colours = np.array([(0, 0, 0, 0), *((*c, 190) for c in PALETTE)], dtype="uint8")
    out = io.BytesIO()
    Image.fromarray(colours[classes].repeat(8, 0).repeat(8, 1)).save(out, "PNG")
    return out.getvalue()


def forecast(local: ZoneInfo) -> list[dict]:
    today = datetime.now(local).date()
    days = [(61, 9, 4, 1.7), (2, 8, 3, 0), (0, 7, 1, 0), (0, 8, 2, 0), (61, 11, 7, 11.2), (61, 10, 6, 4.6), (3, 8, 4, 0.4), (2, 9, 3, 0)]
    return [
        {
            "date": str(today + timedelta(days=i)), "weather_code": code, "temperature_max_c": high, "temperature_min_c": low,
            "precipitation_sum_mm": mm, "wind_max_kph": 24, "wind_direction_deg": 230,
            "sunrise": f"{today + timedelta(days=i)}T08:48", "sunset": f"{today + timedelta(days=i)}T16:31",
        }
        for i, (code, high, low, mm) in enumerate(days)
    ]  # fmt: skip


def hours(local: ZoneInfo) -> list[dict]:
    start = datetime.now(local).replace(hour=0, minute=0, second=0, microsecond=0)
    this = datetime.now(local).hour
    wet = {this: 0.5, this + 1: 1.2}
    return [
        {
            "time": (start + timedelta(hours=i)).isoformat(), "weather_code": 61 if i in wet else 2 if i % 24 > 8 else 3,
            "temperature_c": 5 + 4 * math.sin((i % 24 - 8) / 24 * 2 * math.pi), "precipitation_mm": wet.get(i, 0),
            "wind_speed_kph": 15 + i % 9, "wind_direction_deg": 230, "wind_gusts_kph": 38 + i % 8,
            "relative_humidity_pct": 61 + i % 31, "uv_index": 1 if 10 < i % 24 < 15 else 0,
        }
        for i in range(24 * 8)
    ]  # fmt: skip


ANSWERS = {
    "nl": "Ja, maar houd het bij **25 minuten**. Daarna begint het in {place} te regenen, het hardst na ongeveer drie kwartier. Vertrek anders als de bui voorbij is.",
    "en": "Yes, but keep it under **25 minutes**. After that it starts raining in {place}, heaviest in about three quarters of an hour. Or leave once the shower has passed.",
}


class Handler(BaseHTTPRequestHandler):
    def do_GET(self) -> None:
        global mode
        parts = self.path.split("?")[0].strip("/").split("/")
        if parts[0] == "mode":
            mode = parts[1]
            return self.send({"mode": mode})
        if parts == ["live-activities"]:
            return self.send(live_activities)
        if mode == "broken":
            return self.send_error(503)
        if mode == "slow":
            time.sleep(5)
        match parts:
            case ["api", "frames"]:
                self.send({"generated_at": iso(now()), "frames": frames()})
            case ["api", "rain", "places"]:
                places = [{"name": n, "lat": la, "lon": lo, "temperature_c": t, "samples": samples(la, lo)} for n, (la, lo, t) in CITIES.items()]
                self.send({"analysis_at": iso(now()), "places": places})
            case ["api", "rain", lat, lon]:
                self.send({"lat": float(lat), "lon": float(lon), "analysis_at": iso(now()), "samples": samples(float(lat), float(lon))})
            case ["api", "weather", lat, lon]:
                current = {
                    "observed_at": iso(now()), "condition_label": "Half bewolkt",
                    "temperature_c": 8.1, "feels_like_c": 5.2, "condition": "partly-cloudy", "wind_speed_bft": 4,
                    "wind_direction_deg": 225, "humidity_pct": 72, "rainfall_24h_mm": 1.8,
                }  # fmt: skip
                station = {"name": "Schiphol", "id": "06240", "lat": 52.32, "lon": 4.79, "distance_km": 9.5, "network": "knmi"}
                if is_british(float(lat), float(lon)):
                    station |= {"name": "Heathrow", "id": "03772", "lat": 51.48, "lon": -0.45, "network": "metoffice"}
                self.send({"station": station, "current": current})
            case ["api", "forecast", lat, lon]:
                self.send({"lat": float(lat), "lon": float(lon), "source": "fixture", "days": forecast(zone(float(lat), float(lon)))})
            case ["api", "forecast", lat, lon, "hourly"]:
                local = zone(float(lat), float(lon))
                self.send({"lat": float(lat), "lon": float(lon), "source": "fixture", "timezone": local.key, "hours": hours(local)})
            case ["tiles", frame, z, x, y]:
                png = tile(frame, int(z), int(x), int(y.removesuffix(".png")))
                self.send(png, "image/png") if png else self.send_error(404)
            case _:
                self.send_error(404)

    def do_POST(self) -> None:
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.end_headers()
        time.sleep(0.6)
        for word in ANSWERS[body["context"]["language"]].format(place=PLACE).split(" "):
            chunk = {"choices": [{"delta": {"content": word + " "}}]}
            self.wfile.write(f"data: {json.dumps(chunk)}\n\n".encode())
            self.wfile.flush()
            time.sleep(0.03)
        self.wfile.write(b"data: [DONE]\n\n")

    def do_PUT(self) -> None:
        self.live_activity(json.loads(self.rfile.read(int(self.headers["Content-Length"]))))

    def do_DELETE(self) -> None:
        self.live_activity(None)

    def live_activity(self, place: dict | None) -> None:
        if mode == "broken" or not self.path.startswith("/api/live-activities/"):
            return self.send_error(503 if mode == "broken" else 404)
        token = self.path.rsplit("/", 1)[1]
        live_activities.pop(token, None)
        if place is not None:
            live_activities[token] = place
        self.send_response(204)
        self.end_headers()

    def send(self, body: dict | bytes, kind: str = "application/json") -> None:
        data = body if isinstance(body, bytes) else json.dumps(body).encode()
        self.send_response(200)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *_: object) -> None:
        """Quiet: the map asks for hundreds of tiles."""


if __name__ == "__main__":
    print(f"Weather on http://localhost:{PORT}")
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
