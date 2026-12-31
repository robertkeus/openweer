import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageContext } from "~/i18n/LanguageContext";
import type { WeatherResponse } from "~/lib/api";
import { formatHm } from "~/lib/format";
import { TimeZoneContext } from "~/lib/time-zone";
import { CurrentConditions } from "./CurrentConditions";

const weather = (
  network?: WeatherResponse["station"]["network"],
): WeatherResponse => ({
  station: {
    name: "München-Stadt",
    id: "10865",
    lat: 48.16,
    lon: 11.54,
    distance_km: 3.8,
    network,
  },
  current: {
    observed_at: "2026-12-31T11:50:00Z",
    temperature_c: 6,
    feels_like_c: 3,
    condition: "rain",
    condition_label: "Regen",
    wind_speed_mps: 4.1,
    wind_speed_bft: 3,
    wind_direction_deg: 220,
    wind_direction_compass: "ZW",
    humidity_pct: 81.6,
    pressure_hpa: 1002.3,
    rainfall_1h_mm: 0.1,
    rainfall_24h_mm: 3.3,
    cloud_cover_octas: 7,
    visibility_m: 69878,
  },
});

describe("CurrentConditions", () => {
  it("names the owner of the station", () => {
    render(<CurrentConditions weather={weather("dwd")} detailed />);
    expect(screen.getByText(/DWD-station München-Stadt/)).toBeInTheDocument();
    expect(screen.getByText("ZW 3 Bft")).toBeInTheDocument();
  });

  it("shows a British station in British time", () => {
    render(
      <TimeZoneContext value="Europe/London">
        <CurrentConditions weather={weather("metoffice")} detailed />
      </TimeZoneContext>,
    );
    expect(
      screen.getByText(/Met Office-station .*, \d\d:\d\d/),
    ).toHaveTextContent(
      formatHm(weather().current.observed_at, "Europe/London"),
    );
  });

  it("takes KNMI for granted when the server does not say", () => {
    render(<CurrentConditions weather={weather()} detailed />);
    expect(screen.getByText(/KNMI-station/)).toBeInTheDocument();
  });

  it("says so when there are no measurements", () => {
    render(<CurrentConditions weather={null} />);
    expect(screen.getByText(/geen metingen/)).toBeInTheDocument();
  });

  it.each([
    ["en", "Rain", "SW 3 Bft", /DWD station/],
    ["fr", "Pluie", "SO 3 Bft", /DWD/],
    ["de", "Regen", "SW 3 Bft", /DWD-Station/],
  ] as const)("translates what the API says in %s", (lang, sky, wind, by) => {
    render(
      <LanguageContext value={lang}>
        <CurrentConditions weather={weather("dwd")} detailed />
      </LanguageContext>,
    );
    expect(screen.getByText(sky)).toBeInTheDocument();
    expect(screen.getByText(wind)).toBeInTheDocument();
    expect(screen.getByText(by)).toBeInTheDocument();
  });
});
