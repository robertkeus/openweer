/**
 * A radar map inside a page. It stays still until you tap it, so it never
 * catches a scroll that was meant for the page.
 */

import { useState } from "react";
import { useTexts } from "~/i18n/LanguageContext";
import { radarTexts } from "~/i18n/texts/radar";
import type { Frame } from "~/lib/api";
import { MapFrame } from "./MapFrame";
import type { SelectedPlace } from "./PlaceSearch";

export function StaticRadar({
  frames,
  currentIndex,
  place,
  className,
}: {
  frames: readonly Frame[];
  currentIndex: number;
  place: SelectedPlace;
  className: string;
}) {
  const t = useTexts(radarTexts);
  const [active, setActive] = useState(false);
  return (
    <div className={`relative ${className}`}>
      <MapFrame
        frames={frames}
        currentIndex={currentIndex}
        place={place}
        view="region"
        legend="note"
        zoomButtons={active}
      >
        {active ? null : (
          <button
            type="button"
            onClick={() => setActive(true)}
            aria-label={t.mapControl}
            className="absolute inset-0 cursor-pointer"
          />
        )}
      </MapFrame>
    </div>
  );
}
