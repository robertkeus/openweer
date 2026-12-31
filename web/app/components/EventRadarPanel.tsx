/**
 * The radar on an event page: the map at the venue over the full width, with
 * the same timeline as the home page, in normal document flow.
 */

import { useTexts } from "~/i18n/LanguageContext";
import { radarTexts } from "~/i18n/texts/radar";
import type { FramesResponse, RainResponse } from "~/lib/api";
import { useLiveFrames } from "~/lib/use-live-frames";
import { useRadarTimeline } from "~/lib/use-radar-timeline";
import type { SelectedPlace } from "./PlaceSearch";
import { StaticRadar } from "./StaticRadar";
import { Timeline } from "./Timeline";

interface Props {
  initialFrames: FramesResponse;
  place: SelectedPlace;
  rain: RainResponse | null;
}

export function EventRadarPanel({ initialFrames, place, rain }: Props) {
  const t = useTexts(radarTexts);
  const liveFrames = useLiveFrames(initialFrames);
  const timeline = useRadarTimeline(liveFrames);
  if (timeline.frames.length === 0) return null;
  return (
    <section aria-label={t.radar} className="border-t border-ink">
      <StaticRadar
        frames={timeline.frames}
        currentIndex={timeline.currentIndex}
        place={place}
        className="event-radar h-[330px] lg:h-[520px]"
      />
      <Timeline
        frames={timeline.frames}
        currentIndex={timeline.currentIndex}
        nowIndex={timeline.nowIndex}
        isPlaying={timeline.isPlaying}
        rainSamples={rain?.samples}
        onSeek={timeline.seek}
        onTogglePlay={timeline.togglePlay}
      />
    </section>
  );
}
