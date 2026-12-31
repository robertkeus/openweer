/**
 * What floats on the phone's map: the moment it shows, and the player. On wide
 * screens the answer and the timeline have room for both, so these hide.
 */

import { useTexts } from "~/i18n/LanguageContext";
import { radarTexts } from "~/i18n/texts/radar";
import {
  FORECAST_HORIZON_HOURS,
  type ForecastHorizonHours,
} from "~/lib/frames";
import { Icon } from "./icons";
import { MomentLabel } from "./parts";

export function MapMoment({
  now,
  text,
  kind,
}: {
  now: boolean;
  text: string;
  kind?: string;
}) {
  return (
    <div className="absolute left-0 top-0 flex h-7 items-center bg-bg pl-5 pr-2.5 lg:hidden">
      <MomentLabel now={now}>
        {text}
        {kind ? <span className="text-muted">{kind}</span> : null}
      </MomentLabel>
    </div>
  );
}

export function MapPlayer({
  isPlaying,
  onTogglePlay,
  horizonHours,
  onHorizonChange,
}: {
  isPlaying: boolean;
  onTogglePlay: () => void;
  horizonHours: ForecastHorizonHours;
  onHorizonChange: (next: ForecastHorizonHours) => void;
}) {
  const t = useTexts(radarTexts);
  return (
    <div className="absolute bottom-8 left-5 flex border border-ink bg-bg lg:hidden">
      <button
        type="button"
        onClick={onTogglePlay}
        aria-pressed={isPlaying}
        aria-label={isPlaying ? t.pause : t.play}
        className="grid size-[46px] place-items-center bg-ink text-on-ink"
      >
        <Icon name={isPlaying ? "Pause" : "Play"} className="size-5" />
      </button>
      <label className="relative flex items-center has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink">
        <span className="sr-only">{t.howFarAhead}</span>
        <select
          value={horizonHours}
          onChange={(e) =>
            onHorizonChange(Number(e.target.value) as ForecastHorizonHours)
          }
          className="h-full cursor-pointer appearance-none bg-bg pl-3.5 pr-9 text-sm font-medium outline-none"
        >
          {FORECAST_HORIZON_HOURS.map((h) => (
            <option key={h} value={h}>
              {t.horizonOption(h)}
            </option>
          ))}
        </select>
        <Icon
          name="ChevronDown"
          className="pointer-events-none absolute right-3 size-4"
        />
      </label>
    </div>
  );
}
