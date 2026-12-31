/**
 * The page's headline: the answer. Follows the timeline cursor, and says so
 * plainly when there is no radar to base an answer on.
 */

import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { homeTexts } from "~/i18n/texts/home";
import type { RainSample } from "~/lib/api";
import { answerAt, answerNow } from "~/lib/answer";
import { formatHm } from "~/lib/format";
import { useTimeZone } from "~/lib/time-zone";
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
  const lang = useLanguage();
  const timeZone = useTimeZone();
  if (unknown) return <AnswerUnknown {...unknown} />;
  const answer = cursor
    ? answerAt(samples, cursor, lang, timeZone)
    : answerNow(samples, lang, timeZone);
  const now = samples.find((s) => s.minutes_ahead === 0);
  if (!answer || !now) return null;
  return (
    <Frame>
      <Moment now={!cursor}>
        {cursor
          ? momentText(cursor.minutes_ahead, cursor.valid_at, lang, timeZone)
          : nowText(now.valid_at, lang, timeZone)}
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
            {answerNow(samples, lang, timeZone)?.detail}
          </span>
        ) : null}
      </p>
    </Frame>
  );
}

/** Past the radar, in the parts of the map the weather model does not reach. */
function AnswerUnknown({ minutes, iso }: { minutes: number; iso: string }) {
  const lang = useLanguage();
  const timeZone = useTimeZone();
  const t = useTexts(homeTexts).unknown;
  return (
    <Frame>
      <Moment>{momentText(minutes, iso, lang, timeZone)}</Moment>
      <h1 className={HEADLINE}>
        <TwoLines lines={t.headline} />
      </h1>
      <p className="max-w-[410px] text-sm leading-normal lg:min-h-[3em] lg:text-base">
        {t.detail}
      </p>
    </Frame>
  );
}

export function AnswerLoading() {
  const t = useTexts(homeTexts).loading;
  return (
    <Frame>
      {/* The server doesn't know your place yet, so this is the page's title. */}
      <h1 className="sr-only">{t.title}</h1>
      <p className="sr-only" role="status">
        {t.status}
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
  const t = useTexts(homeTexts).outage;
  const timeZone = useTimeZone();
  return (
    <Frame>
      <Moment>{since ? t.since(formatHm(since, timeZone)) : t.noImage}</Moment>
      <h1 className={HEADLINE}>
        <TwoLines lines={t.headline} />
      </h1>
      <p className="max-w-[410px] text-sm leading-normal lg:text-base">
        {t.detail}
      </p>
      <div className="grid gap-3">
        <button type="button" onClick={onRetry} className="btn">
          {t.retry}
          <Icon name="Renew" className="size-[18px]" />
        </button>
        <a href="#dagen" className="btn btn-ghost max-lg:hidden">
          {t.toDays}
          <Icon name="ArrowRight" className="size-[18px]" />
        </a>
      </div>
    </Frame>
  );
}

/** Side by side on phones, under each other beside the map. */
function TwoLines({ lines }: { lines: readonly [string, string] }) {
  return (
    <>
      <span className="lg:block">{lines[0]} </span>
      <span className="lg:block">{lines[1]}</span>
    </>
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
