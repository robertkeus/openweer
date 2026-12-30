import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it } from "vitest";
import type { DailyForecast, HourlySlot } from "~/lib/api";
import { Days } from "./Days";

const isoDay = (offset: number) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam" }).format(
    new Date(Date.now() + offset * 86_400_000),
  );
const day = (offset: number, mm: number): DailyForecast => ({
  date: isoDay(offset),
  weather_code: mm ? 61 : 0,
  temperature_max_c: 20 + offset,
  temperature_min_c: 10,
  precipitation_sum_mm: mm,
  precipitation_probability_pct: mm ? 80 : 0,
  wind_max_kph: 20,
  wind_direction_deg: 225,
  sunrise: null,
  sunset: null,
});
const hours: HourlySlot[] = [0, 1].flatMap((offset) =>
  Array.from({ length: 24 }, (_, h) => ({
    time: new Date(
      Date.parse(`${isoDay(offset)}T00:30:00+01:00`) + h * 3_600_000,
    ).toISOString(),
    weather_code: 0,
    temperature_c: 15,
    apparent_temperature_c: 15,
    precipitation_mm: offset === 1 && h === 12 ? 1.2 : 0,
    precipitation_probability_pct: 0,
    wind_speed_kph: 10,
    wind_direction_deg: 225,
    wind_gusts_kph: 20,
    relative_humidity_pct: 60,
    cloud_cover_pct: 10,
    uv_index: 3,
    is_day: true,
  })),
);
const props = {
  placeName: "Amsterdam",
  forecast: {
    lat: 52,
    lon: 5,
    source: "open-meteo",
    days: [day(0, 0), day(1, 1.2)],
  },
  hourly: {
    lat: 52,
    lon: 5,
    source: "open-meteo",
    timezone: "Europe/Amsterdam",
    hours,
  },
};

describe("Days", () => {
  // jsdom has no modal dialogs.
  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
  });

  it("only promises eight days with a full forecast and dates the phone rows", () => {
    const days = Array.from({ length: 8 }, (_, i) => day(i, 0));
    const { rerender } = render(
      <Days {...props} forecast={{ ...props.forecast, days }} />,
    );
    expect(
      screen.getByRole("heading", { name: "8 dagen in Amsterdam" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Kies een dag voor het weer per uur."),
    ).toBeInTheDocument();
    const rows = screen
      .getAllByRole("button")
      .filter((el) => el.getAttribute("aria-haspopup") === "dialog");
    expect(rows.map((row) => row.querySelector("time")?.dateTime)).toEqual(
      days.map((d) => d.date),
    );
    rerender(<Days {...props} />);
    expect(
      screen.getByRole("heading", { name: "Komende dagen" }),
    ).toBeInTheDocument();
  });

  it("shows the hours of the chosen day", async () => {
    render(<Days {...props} />);
    expect(screen.queryByText("1,2")).not.toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: /Morgen/, pressed: false }),
    );
    expect(
      within(screen.getByRole("table")).getByText("1,2"),
    ).toBeInTheDocument();
  });

  it("opens a day as a sheet from the phone list", async () => {
    render(<Days {...props} />);
    const row = screen
      .getAllByRole("button", { name: /Morgen/ })
      .find((b) => b.getAttribute("aria-haspopup") === "dialog");
    await userEvent.click(row as HTMLElement);
    expect(screen.getByRole("dialog", { name: "Morgen" })).toHaveTextContent(
      "1,2 mm verwacht",
    );
  });

  it("says so when the forecast is missing, and keeps days when only hours fail", () => {
    const { rerender } = render(<Days {...props} forecast={null} />);
    expect(
      screen.getByText(/verwachting is even niet beschikbaar/),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Kies een dag/)).not.toBeInTheDocument();
    rerender(<Days {...props} hourly={null} />);
    expect(screen.queryByText(/Kies een dag/)).not.toBeInTheDocument();
    expect(
      screen.getAllByText(/uren zijn even niet beschikbaar/),
    ).not.toHaveLength(0);
    expect(screen.getAllByText("Vandaag")).not.toHaveLength(0);
  });
});
