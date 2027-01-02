/** Offers the tools for as long as the page that has them is open. */

import { useEffect, useEffectEvent } from "react";
import { useLanguage } from "~/i18n/LanguageContext";
import { useCountry } from "~/i18n/SiteContext";
import { offerTools } from "./browser";

/** On every page: the weather, and the places to ask it for. */
export function useWeatherTools(): void {
  const lang = useLanguage();
  const home = useCountry();
  useEffect(
    () =>
      offerTools(async (signal) => {
        const [{ findPlaceTool }, { serverTools }] = await Promise.all([
          import("./place-tools"),
          import("./server-tools"),
        ]);
        return [findPlaceTool(lang, home), ...(await serverTools(signal))];
      }),
    [lang, home],
  );
}

/** On the radar page: show a place there. */
export function useRadarTool(
  show: (place: { name: string; lat: number; lon: number }) => void,
): void {
  const onShow = useEffectEvent(show);
  useEffect(
    () =>
      offerTools(async () => {
        const { showPlaceTool } = await import("./place-tools");
        return [showPlaceTool((place) => onShow(place))];
      }),
    [],
  );
}
