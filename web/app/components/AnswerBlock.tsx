/**
 * The page's headline: the answer. Follows the timeline cursor, and says so
 * plainly when there is no radar to base an answer on.
 */

import type { RainSample } from "~/lib/api";
import { answerAt, answerNow } from "~/lib/answer";
import { formatHm } from "~/lib/format";
import { Icon } from "./icons";
import { Block, MomentLabel, nowText } from "./parts";
import { relativeTime } from "./timeline-model";

const HEADLINE = "display text-[46px] lg:text-[76px]";

interface Props {
  samples: readonly RainSample[];
  /** Sample under the cursor; null at "now". */
  cursor: RainSample | null;
}

export function AnswerBlock({ samples, cursor }: Props) {
  const answer = cursor ? answerAt(samples, cursor) : answerNow(samples);
  const now = samples.find((s) => s.minutes_ahead === 0);
  if (!answer || !now) return null;
  return (
    <Frame>
      <MomentLabel now={!cursor}>
        {cursor
          ? `${capitalize(relativeTime(cursor.minutes_ahead))}, ${formatHm(cursor.valid_at)}`
          : nowText(now.valid_at)}
      </MomentLabel>
      <h1 className={HEADLINE}>
        {answer.headline.map((line) => (
          <span key={line} className="block">
            {line}{" "}
          </span>
        ))}
      </h1>
      <p className="min-h-[1.5em] max-w-[410px] text-sm leading-normal lg:min-h-[3em] lg:text-base">
        {answer.detail}
      </p>
    </Frame>
  );
}

export function AnswerLoading() {
  return (
    <Frame>
      <p className="sr-only" role="status">
        Voorspelling laden
      </p>
      <Block className="my-px h-3.5 w-[220px]" />
      <div className="grid gap-2 lg:gap-4">
        <Block className="h-10 w-[180px] lg:h-[60px] lg:w-[296px]" />
        <Block className="h-10 w-[125px] lg:h-[60px] lg:w-[200px]" />
      </div>
      <Block className="mt-1 h-3.5 w-full max-w-[400px]" />
    </Frame>
  );
}

export function AnswerUnavailable({
  since,
  onRetry,
}: {
  /** Time of the last radar image, if there is one. */
  since: string | null;
  onRetry: () => void;
}) {
  return (
    <Frame>
      <MomentLabel>
        {since
          ? `Geen nieuw radarbeeld sinds ${formatHm(since)}`
          : "Geen radarbeeld"}
      </MomentLabel>
      <h1 className={HEADLINE}>
        <span className="block">De radar </span>
        <span className="block">ligt stil.</span>
      </h1>
      <p className="max-w-[410px] text-sm leading-normal lg:text-base">
        Er komen even geen nieuwe beelden binnen. We proberen het elke minuut
        opnieuw. De verwachting voor de komende dagen werkt nog wel.
      </p>
      <div className="grid gap-3">
        <button type="button" onClick={onRetry} className="btn">
          Nu opnieuw proberen
          <Icon name="Renew" className="size-[18px]" />
        </button>
        <a href="#dagen" className="btn btn-ghost">
          Bekijk de komende dagen
          <Icon name="ArrowRight" className="size-[18px]" />
        </a>
      </div>
    </Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-2 lg:gap-[18px]">{children}</div>;
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
