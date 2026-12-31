/** Clock times are those of the place on screen, not those of the visitor. */

import { createContext, use } from "react";
import { type Coords, isInUk } from "./geolocation";

export type TimeZone = "Europe/Amsterdam" | "Europe/London";

/** The Netherlands, Belgium and Germany share one clock. */
export const DUTCH_TIME: TimeZone = "Europe/Amsterdam";

export function timeZoneOf(place: Coords | null | undefined): TimeZone {
  return place && isInUk(place) ? "Europe/London" : DUTCH_TIME;
}

/** Set by a page whose visitor chooses the place. */
export const TimeZoneContext = createContext<TimeZone>(DUTCH_TIME);

export function useTimeZone(): TimeZone {
  return use(TimeZoneContext);
}
