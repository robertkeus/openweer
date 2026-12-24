import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, ApiError } from "./api";
import { usePlaceWeather } from "./use-place-weather";

const place = { lat: 52.37, lon: 4.89 };
const rain = {
  lat: 52.37,
  lon: 4.89,
  analysis_at: "2027-07-20T12:20:00Z",
  samples: [],
};
const down = () => Promise.reject(new ApiError(503, "/api", "down"));

describe("usePlaceWeather", () => {
  beforeEach(() => {
    vi.spyOn(api, "rain").mockResolvedValue(rain);
    vi.spyOn(api, "weather").mockImplementation(down);
    vi.spyOn(api, "forecast").mockImplementation(down);
    vi.spyOn(api, "forecastHourly").mockImplementation(down);
  });
  afterEach(() => vi.restoreAllMocks());

  it("lets one feed fail without losing the others", async () => {
    const { result } = renderHook(() => usePlaceWeather(place));
    expect(result.current.rain).toBeUndefined();
    await waitFor(() => expect(result.current.rain).toEqual(rain));
    expect(result.current.weather).toBeNull();
  });

  it("asks nothing until there is a place", () => {
    renderHook(() => usePlaceWeather(null));
    expect(api.rain).not.toHaveBeenCalled();
  });

  it("retries after an outage", async () => {
    vi.mocked(api.rain).mockImplementationOnce(down);
    const { result } = renderHook(() => usePlaceWeather(place));
    await waitFor(() => expect(result.current.rain).toBeNull());
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.rain).toEqual(rain));
  });
});
