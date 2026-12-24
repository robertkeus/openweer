/**
 * Turns the rain samples for one place into the sentence that opens the page:
 * "Droog tot 14:45." Pure, so every wording is covered by tests.
 */

import type { RainSample } from "./api";
import { formatHm, formatMm, rainVerdict } from "./format";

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
export function answerNow(samples: readonly RainSample[]): Answer | null {
  const nowcast = nowcastOf(samples);
  if (nowcast.length === 0) return null;
  const horizon = formatHm(nowcast[nowcast.length - 1].valid_at);
  const shower = nextShower(nowcast);

  if (!shower) {
    return {
      headline: ["Het blijft", "droog."],
      detail: `Zeker tot ${horizon} valt er geen regen.`,
    };
  }

  const peakAt = formatHm(shower.peak.valid_at);
  if (shower.start !== nowcast[0]) {
    const after = shower.end
      ? `${showerNoun(shower)} van ${duration(shower)}, het hardst rond ${peakAt}. Vanaf ${formatHm(shower.end.valid_at)} is het weer droog.`
      : `${showerNoun(shower)}, het hardst rond ${peakAt}. Het blijft zeker tot ${horizon} nat.`;
    return {
      headline: ["Droog tot", `${formatHm(shower.start.valid_at)}.`],
      detail: `Daarna ${after}`,
    };
  }

  const hardest = `Het hardst rond ${peakAt}, met ${formatMm(shower.peak.mm_per_h)} mm per uur.`;
  if (!shower.end) {
    return {
      headline: ["Het blijft", "regenen."],
      detail: `Zeker tot ${horizon}. ${hardest}`,
    };
  }
  const rest = nextShower(nowcast.slice(nowcast.indexOf(shower.end)));
  return {
    headline: ["Regen tot", `${formatHm(shower.end.valid_at)}.`],
    detail: rest
      ? `${hardest} Om ${formatHm(rest.start.valid_at)} begint het opnieuw.`
      : `${hardest} Daarna is het droog, zeker tot ${horizon}.`,
  };
}

/** What the headline says while the timeline is scrubbed to another moment. */
export function answerAt(
  samples: readonly RainSample[],
  at: RainSample,
): Answer {
  const past = at.minutes_ahead < 0;
  const verdict = rainVerdict(at.mm_per_h);
  if (verdict === "droog") {
    const later = nextShower(
      samples.filter((s) => s.minutes_ahead > at.minutes_ahead),
    );
    return {
      headline: past ? ["Toen was", "het droog."] : ["Dan is", "het droog."],
      detail:
        later && later.start.minutes_ahead <= NOWCAST_MINUTES
          ? `Om ${formatHm(later.start.valid_at)} ${later.start.minutes_ahead < 0 ? "begon" : "begint"} het te regenen.`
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
    hardest?.minutes_ahead === at.minutes_ahead
      ? "Dit is het hardste moment."
      : "",
    dryAgain ? `Om ${formatHm(dryAgain.valid_at)} is het droog.` : "",
  ];
  return {
    headline: [
      { licht: "Lichte bui,", matig: "Matige bui,", zwaar: "Zware bui," }[
        verdict
      ],
      `${formatMm(at.mm_per_h)} mm/u.`,
    ],
    detail: parts.filter(Boolean).join(" "),
  };
}

/** One line for lists: "Droog tot 14:45", "Regen tot 14:25". */
export function shortAnswer(samples: readonly RainSample[]): string | null {
  const nowcast = nowcastOf(samples);
  if (nowcast.length === 0) return null;
  const horizon = formatHm(nowcast[nowcast.length - 1].valid_at);
  const shower = nextShower(nowcast);
  if (!shower) return `Zeker tot ${horizon} droog`;
  if (shower.start !== nowcast[0])
    return `Droog tot ${formatHm(shower.start.valid_at)}`;
  return shower.end
    ? `Regen tot ${formatHm(shower.end.valid_at)}`
    : `Zeker tot ${horizon} regen`;
}

function showerNoun(shower: Shower): string {
  const verdict = rainVerdict(shower.peak.mm_per_h);
  if (verdict === "licht") return "een lichte bui";
  return verdict === "zwaar" ? "een zware bui" : "een bui";
}

function duration({ start, end }: Shower): string {
  const minutes = (end?.minutes_ahead ?? NOWCAST_MINUTES) - start.minutes_ahead;
  const words: Record<number, string> = {
    15: "een kwartier",
    30: "een half uur",
    45: "drie kwartier",
    60: "een uur",
    90: "anderhalf uur",
  };
  return words[minutes] ?? `${minutes} minuten`;
}
