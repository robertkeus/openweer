/**
 * A radar map inside a page. It stays still until you tap it, so it never
 * catches a scroll that was meant for the page.
 */

import { useState } from "react";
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
            aria-label="Kaart bedienen"
            className="absolute inset-0 cursor-pointer"
          />
        )}
      </MapFrame>
    </div>
  );
}
