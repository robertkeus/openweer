/**
 * The page's headline: the answer. Follows the timeline cursor, and says so
 * plainly when there is no radar to base an answer on.
 */

import type { RainSample } from "~/lib/api";
import { answerAt, answerNow } from "~/lib/answer";
import { formatHm } from "~/lib/format";
import { Icon } from "./icons";
import { Block, MomentLabel, nowText } from "./parts";
import { momentText } from "./timeline-model";

/** One line on phones, so the map gets the room; two large ones beside it. */
export const HEADLINE = "display text-[min(40px,9.6vw)] lg:text-[76px]";

interface Props {
  samples: readonly RainSample[];
  /** Sample under the cursor; null at "now". */
  cursor: RainSample | null;
  /** The moment under the cursor when nothing is known about it here. */
  unknown?: { minutes: number; iso: string } | null;
}

export function AnswerBlock({ samples, cursor, unknown }: Props) {
  if (unknown) return <AnswerUnknown {...unknown} />;
  const answer = cursor ? answerAt(samples, cursor) : answerNow(samples);
  const now = samples.find((s) => s.minutes_ahead === 0);
  if (!answer || !now) return null;
  return (
    <Frame>
      <Moment now={!cursor}>
        {cursor
          ? momentText(cursor.minutes_ahead, cursor.valid_at)
          : nowText(now.valid_at)}
      </Moment>
      <h1 className={HEADLINE}>
        {answer.headline.map((line) => (
          <span key={line} className="lg:block">
            {line}{" "}
          </span>
        ))}
      </h1>
      <p className="grid max-w-[410px] text-sm leading-normal lg:min-h-[3em] lg:text-base">
        <span className="[grid-area:1/1]">{answer.detail}</span>
        {cursor ? (
          // Keeps the height of the answer for now, so scrubbing never moves the map.
          <span aria-hidden="true" className="invisible [grid-area:1/1]">
            {answerNow(samples)?.detail}
          </span>
        ) : null}
      </p>
    </Frame>
  );
}

/** Past the radar, in the parts of Germany the weather model does not reach. */
function AnswerUnknown({ minutes, iso }: { minutes: number; iso: string }) {
  return (
    <Frame>
      <Moment>{momentText(minutes, iso)}</Moment>
      <h1 className={HEADLINE}>
        <span className="lg:block">Hier nog </span>
        <span className="lg:block">onbekend.</span>
      </h1>
      <p className="max-w-[410px] text-sm leading-normal lg:min-h-[3em] lg:text-base">
        Voor deze plek kijkt de kaart twee uur vooruit. De verwachting per uur
        staat onder de kaart.
      </p>
    </Frame>
  );
}

export function AnswerLoading() {
  return (
    <Frame>
      {/* The server doesn't know your place yet, so this is the page's title. */}
      <h1 className="sr-only">Regenradar: tot hoe laat blijft het droog?</h1>
      <p className="sr-only" role="status">
        Voorspelling laden
      </p>
      <Block className="my-px hidden h-3.5 w-[220px] lg:block" />
      <Block className="h-10 w-[290px] max-w-full lg:h-[60px] lg:w-[296px]" />
      <Block className="hidden h-[60px] w-[200px] lg:block" />
      <Block className="my-[3.5px] h-3.5 w-full max-w-[400px]" />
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
      <Moment>
        {since
          ? `Geen nieuw radarbeeld sinds ${formatHm(since)}`
          : "Geen radarbeeld"}
      </Moment>
      <h1 className={HEADLINE}>
        <span className="lg:block">De radar </span>
        <span className="lg:block">ligt stil.</span>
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
        <a href="#dagen" className="btn btn-ghost max-lg:hidden">
          Bekijk de komende dagen
          <Icon name="ArrowRight" className="size-[18px]" />
        </a>
      </div>
    </Frame>
  );
}

/** Phones say this on the map (see MapOverlays). */
function Moment(props: { now?: boolean; children: React.ReactNode }) {
  return (
    <div className="hidden lg:block">
      <MomentLabel {...props} />
    </div>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-1.5 lg:gap-[18px]">{children}</div>;
}
