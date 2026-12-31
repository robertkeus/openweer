/**
 * Turns the rain samples for one place into the sentence that opens the page:
 * "Droog tot 14:45." Pure, so every wording is covered by tests. The words per
 * language are in i18n/texts/answer.ts.
 */

import type { Lang } from "~/i18n/languages";
import { answerTexts } from "~/i18n/texts/answer";
import type { RainSample } from "./api";
import { formatHm, formatMm, type RainVerdict, rainVerdict } from "./format";
import { DUTCH_TIME, type TimeZone } from "./time-zone";

/** Radar looks two hours ahead; the answer never claims more than that. */
export const NOWCAST_MINUTES = 120;
/** Below this many dry minutes in between, two showers read as one. */
const MERGE_GAP_MINUTES = 10;
const WET = 0.1;

export interface Answer {
  /** One or two lines, set in display type. */
  headline: readonly string[];
  detail: string;
}

interface Shower {
  start: RainSample;
  /** First dry sample after the shower; null when it outlasts the radar. */
  end: RainSample | null;
  peak: RainSample;
}

export function nowcastOf(samples: readonly RainSample[]): RainSample[] {
  return samples
    .filter((s) => s.minutes_ahead >= 0 && s.minutes_ahead <= NOWCAST_MINUTES)
    .sort((a, b) => a.minutes_ahead - b.minutes_ahead);
}

function nextShower(samples: readonly RainSample[]): Shower | null {
  const from = samples.findIndex((s) => s.mm_per_h >= WET);
  if (from < 0) return null;
  let peak = samples[from];
  let last = from;
  for (let i = from; i < samples.length; i++) {
    const s = samples[i];
    if (s.mm_per_h >= WET) {
      last = i;
      if (s.mm_per_h > peak.mm_per_h) peak = s;
    } else if (
      s.minutes_ahead - samples[last].minutes_ahead >
      MERGE_GAP_MINUTES
    ) {
      break;
    }
  }
  return { start: samples[from], end: samples[last + 1] ?? null, peak };
}

/** The answer for right now. Null when there is no nowcast to base it on. */
export function answerNow(
  samples: readonly RainSample[],
  lang: Lang,
  timeZone: TimeZone = DUTCH_TIME,
): Answer | null {
  const t = answerTexts[lang];
  const clock = (iso: string) => formatHm(iso, timeZone);
  const nowcast = nowcastOf(samples);
  if (nowcast.length === 0) return null;
  const horizon = clock(nowcast[nowcast.length - 1].valid_at);
  const shower = nextShower(nowcast);

  if (!shower) {
    return { headline: t.staysDry, detail: t.noRainUntil(horizon) };
  }

  const peakAt = clock(shower.peak.valid_at);
  if (shower.start !== nowcast[0]) {
    const strength = strengthOf(shower);
    return {
      headline: t.dryUntil(clock(shower.start.valid_at)),
      detail: shower.end
        ? t.thenShower({
            strength,
            minutes: shower.end.minutes_ahead - shower.start.minutes_ahead,
            peak: peakAt,
            dryFrom: clock(shower.end.valid_at),
          })
        : t.thenRain(strength, peakAt, horizon),
    };
  }

  const hardest = t.heaviest(peakAt, formatMm(shower.peak.mm_per_h, lang));
  if (!shower.end) {
    return {
      headline: t.keepsRaining,
      detail: `${t.atLeastUntil(horizon)} ${hardest}`,
    };
  }
  const rest = nextShower(nowcast.slice(nowcast.indexOf(shower.end)));
  return {
    headline: t.rainUntil(clock(shower.end.valid_at)),
    detail: `${hardest} ${rest ? t.startsAgain(clock(rest.start.valid_at)) : t.thenDry(horizon)}`,
  };
}

/** What the headline says while the timeline is scrubbed to another moment. */
export function answerAt(
  samples: readonly RainSample[],
  at: RainSample,
  lang: Lang,
  timeZone: TimeZone = DUTCH_TIME,
): Answer {
  const t = answerTexts[lang];
  const clock = (iso: string) => formatHm(iso, timeZone);
  const past = at.minutes_ahead < 0;
  const verdict = rainVerdict(at.mm_per_h);
  if (verdict === "droog") {
    const later = nextShower(
      samples.filter((s) => s.minutes_ahead > at.minutes_ahead),
    );
    return {
      headline: past ? t.wasDry : t.willBeDry,
      detail:
        later && later.start.minutes_ahead <= NOWCAST_MINUTES
          ? (later.start.minutes_ahead < 0 ? t.rainStarted : t.rainStarts)(
              clock(later.start.valid_at),
            )
          : "",
    };
  }
  const nowcast = nowcastOf(samples);
  const hardest = nowcast.reduce<RainSample | null>(
    (m, s) => (m === null || s.mm_per_h > m.mm_per_h ? s : m),
    null,
  );
  const dryAgain = samples.find(
    (s) => s.minutes_ahead > at.minutes_ahead && s.mm_per_h < WET,
  );
  const parts = [
    hardest?.minutes_ahead === at.minutes_ahead ? t.peak : "",
    dryAgain ? t.dryAt(clock(dryAgain.valid_at)) : "",
  ];
  return {
    headline: [t.shower[verdict], t.showerAmount(formatMm(at.mm_per_h, lang))],
    detail: parts.filter(Boolean).join(" "),
  };
}

/** One line for lists: "Droog tot 14:45", "Regen tot 14:25". */
export function shortAnswer(
  samples: readonly RainSample[],
  lang: Lang,
  timeZone: TimeZone = DUTCH_TIME,
): string | null {
  const t = answerTexts[lang].short;
  const clock = (iso: string) => formatHm(iso, timeZone);
  const nowcast = nowcastOf(samples);
  if (nowcast.length === 0) return null;
  const horizon = clock(nowcast[nowcast.length - 1].valid_at);
  const shower = nextShower(nowcast);
  if (!shower) return t.dryAtLeast(horizon);
  if (shower.start !== nowcast[0]) return t.dry(clock(shower.start.valid_at));
  return shower.end
    ? t.rain(clock(shower.end.valid_at))
    : t.rainAtLeast(horizon);
}

/** The class of the shower's hardest moment. */
function strengthOf(shower: Shower): Exclude<RainVerdict, "droog"> {
  const verdict = rainVerdict(shower.peak.mm_per_h);
  return verdict === "droog" ? "matig" : verdict;
}
