/** The answer: how long it stays dry, in one short sentence. */

import type { RainVerdict } from "~/lib/format";
import type { Texts } from "../languages";

type Wet = Exclude<RainVerdict, "droog">;
type Headline = readonly [string, string];

/** A shower to come; times as "14:45", `minutes` is how long it lasts. */
interface Shower {
  strength: Wet;
  minutes: number;
  peak: string;
  dryFrom: string;
}

interface AnswerTexts {
  staysDry: Headline;
  noRainUntil: (until: string) => string;
  dryUntil: (time: string) => Headline;
  thenShower: (shower: Shower) => string;
  thenRain: (strength: Wet, peak: string, until: string) => string;
  /** `mm` is per hour and already written the way the language does. */
  heaviest: (peak: string, mm: string) => string;
  keepsRaining: Headline;
  atLeastUntil: (until: string) => string;
  rainUntil: (time: string) => Headline;
  startsAgain: (time: string) => string;
  thenDry: (until: string) => string;
  wasDry: Headline;
  willBeDry: Headline;
  rainStarted: (time: string) => string;
  rainStarts: (time: string) => string;
  shower: Record<Wet, string>;
  showerAmount: (mm: string) => string;
  peak: string;
  dryAt: (time: string) => string;
  /** One line for lists. */
  short: {
    dryAtLeast: (until: string) => string;
    dry: (time: string) => string;
    rain: (time: string) => string;
    rainAtLeast: (until: string) => string;
  };
  /** The headline after a place name: "Utrecht, droog tot 14:45." */
  inPlace: (headline: string) => string;
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

const NL_DURATION: Record<number, string> = {
  15: "een kwartier",
  30: "een half uur",
  45: "drie kwartier",
  60: "een uur",
  90: "anderhalf uur",
};
const NL_SHOWER: Record<Wet, string> = {
  licht: "een lichte bui",
  matig: "een bui",
  zwaar: "een zware bui",
};

const nl: AnswerTexts = {
  staysDry: ["Het blijft", "droog."],
  noRainUntil: (until) => `Zeker tot ${until} valt er geen regen.`,
  dryUntil: (time) => ["Droog tot", `${time}.`],
  thenShower: ({ strength, minutes, peak, dryFrom }) =>
    `Daarna ${NL_SHOWER[strength]} van ${NL_DURATION[minutes] ?? `${minutes} minuten`}, het hardst rond ${peak}. Vanaf ${dryFrom} is het weer droog.`,
  thenRain: (strength, peak, until) =>
    `Daarna ${NL_SHOWER[strength]}, het hardst rond ${peak}. Het blijft zeker tot ${until} nat.`,
  heaviest: (peak, mm) => `Het hardst rond ${peak}, met ${mm} mm per uur.`,
  keepsRaining: ["Het blijft", "regenen."],
  atLeastUntil: (until) => `Zeker tot ${until}.`,
  rainUntil: (time) => ["Regen tot", `${time}.`],
  startsAgain: (time) => `Om ${time} begint het opnieuw.`,
  thenDry: (until) => `Daarna is het droog, zeker tot ${until}.`,
  wasDry: ["Toen was", "het droog."],
  willBeDry: ["Dan is", "het droog."],
  rainStarted: (time) => `Om ${time} begon het te regenen.`,
  rainStarts: (time) => `Om ${time} begint het te regenen.`,
  shower: { licht: "Lichte bui,", matig: "Matige bui,", zwaar: "Zware bui," },
  showerAmount: (mm) => `${mm} mm/u.`,
  peak: "Dit is het hardste moment.",
  dryAt: (time) => `Om ${time} is het droog.`,
  short: {
    dryAtLeast: (until) => `Zeker tot ${until} droog`,
    dry: (time) => `Droog tot ${time}`,
    rain: (time) => `Regen tot ${time}`,
    rainAtLeast: (until) => `Zeker tot ${until} regen`,
  },
  inPlace: lowerFirst,
};

const EN_DURATION: Record<number, string> = {
  15: "a quarter of an hour",
  30: "half an hour",
  45: "three quarters of an hour",
  60: "an hour",
  90: "an hour and a half",
};
const EN_SHOWER: Record<Wet, string> = {
  licht: "a light shower",
  matig: "a shower",
  zwaar: "a heavy shower",
};

const en: AnswerTexts = {
  staysDry: ["It stays", "dry."],
  noRainUntil: (until) => `No rain until at least ${until}.`,
  dryUntil: (time) => ["Dry until", `${time}.`],
  thenShower: ({ strength, minutes, peak, dryFrom }) =>
    `Then ${EN_SHOWER[strength]} for ${EN_DURATION[minutes] ?? `${minutes} minutes`}, heaviest around ${peak}. Dry again from ${dryFrom}.`,
  thenRain: (strength, peak, until) =>
    `Then ${EN_SHOWER[strength]}, heaviest around ${peak}. It stays wet until at least ${until}.`,
  heaviest: (peak, mm) => `Heaviest around ${peak}, at ${mm} mm per hour.`,
  keepsRaining: ["It keeps", "raining."],
  atLeastUntil: (until) => `Until at least ${until}.`,
  rainUntil: (time) => ["Rain until", `${time}.`],
  startsAgain: (time) => `It starts again at ${time}.`,
  thenDry: (until) => `Then it’s dry until at least ${until}.`,
  wasDry: ["It was", "dry then."],
  willBeDry: ["It will", "be dry."],
  rainStarted: (time) => `Rain started at ${time}.`,
  rainStarts: (time) => `Rain starts at ${time}.`,
  shower: {
    licht: "Light shower,",
    matig: "Moderate shower,",
    zwaar: "Heavy shower,",
  },
  showerAmount: (mm) => `${mm} mm/h.`,
  peak: "This is the peak.",
  dryAt: (time) => `Dry from ${time}.`,
  short: {
    dryAtLeast: (until) => `Dry until at least ${until}`,
    dry: (time) => `Dry until ${time}`,
    rain: (time) => `Rain until ${time}`,
    rainAtLeast: (until) => `Rain until at least ${until}`,
  },
  inPlace: lowerFirst,
};

const FR_DURATION: Record<number, string> = {
  15: "un quart d’heure",
  30: "une demi-heure",
  45: "trois quarts d’heure",
  60: "une heure",
  90: "une heure et demie",
};
const FR_SHOWER: Record<Wet, string> = {
  licht: "une averse légère",
  matig: "une averse",
  zwaar: "une forte averse",
};

const fr: AnswerTexts = {
  staysDry: ["Le temps", "reste sec."],
  noRainUntil: (until) => `Pas de pluie au moins jusqu’à ${until}.`,
  dryUntil: (time) => ["Sec jusqu’à", `${time}.`],
  thenShower: ({ strength, minutes, peak, dryFrom }) =>
    `Ensuite ${FR_SHOWER[strength]} pendant ${FR_DURATION[minutes] ?? `${minutes} minutes`}, au plus fort vers ${peak}. De nouveau sec à partir de ${dryFrom}.`,
  thenRain: (strength, peak, until) =>
    `Ensuite ${FR_SHOWER[strength]}, au plus fort vers ${peak}. Le temps reste pluvieux au moins jusqu’à ${until}.`,
  heaviest: (peak, mm) => `Le plus fort vers ${peak}, avec ${mm} mm par heure.`,
  keepsRaining: ["Il continue", "de pleuvoir."],
  atLeastUntil: (until) => `Au moins jusqu’à ${until}.`,
  rainUntil: (time) => ["Pluie jusqu’à", `${time}.`],
  startsAgain: (time) => `La pluie reprend à ${time}.`,
  thenDry: (until) => `Ensuite, il fait sec au moins jusqu’à ${until}.`,
  wasDry: ["Il faisait", "sec."],
  willBeDry: ["Il fera", "sec."],
  rainStarted: (time) => `La pluie a commencé à ${time}.`,
  rainStarts: (time) => `La pluie commence à ${time}.`,
  shower: {
    licht: "Averse légère,",
    matig: "Averse modérée,",
    zwaar: "Forte averse,",
  },
  showerAmount: (mm) => `${mm} mm/h.`,
  peak: "C’est le moment le plus fort.",
  dryAt: (time) => `Sec à partir de ${time}.`,
  short: {
    dryAtLeast: (until) => `Sec au moins jusqu’à ${until}`,
    dry: (time) => `Sec jusqu’à ${time}`,
    rain: (time) => `Pluie jusqu’à ${time}`,
    rainAtLeast: (until) => `Pluie au moins jusqu’à ${until}`,
  },
  inPlace: lowerFirst,
};

const DE_DURATION: Record<number, string> = {
  15: "eine Viertelstunde",
  30: "eine halbe Stunde",
  45: "eine Dreiviertelstunde",
  60: "eine Stunde",
  90: "anderthalb Stunden",
};
const DE_SHOWER: Record<Wet, string> = {
  licht: "ein leichter Schauer",
  matig: "ein Schauer",
  zwaar: "ein starker Schauer",
};

const de: AnswerTexts = {
  staysDry: ["Es bleibt", "trocken."],
  noRainUntil: (until) => `Bis mindestens ${until} Uhr fällt kein Regen.`,
  dryUntil: (time) => ["Trocken bis", `${time} Uhr.`],
  thenShower: ({ strength, minutes, peak, dryFrom }) =>
    `Danach ${DE_SHOWER[strength]}, der ${DE_DURATION[minutes] ?? `${minutes} Minuten`} dauert, am stärksten gegen ${peak} Uhr. Ab ${dryFrom} Uhr ist es wieder trocken.`,
  thenRain: (strength, peak, until) =>
    `Danach ${DE_SHOWER[strength]}, am stärksten gegen ${peak} Uhr. Es bleibt bis mindestens ${until} Uhr nass.`,
  heaviest: (peak, mm) =>
    `Am stärksten gegen ${peak} Uhr mit ${mm} mm pro Stunde.`,
  keepsRaining: ["Es regnet", "weiter."],
  atLeastUntil: (until) => `Bis mindestens ${until} Uhr.`,
  rainUntil: (time) => ["Regen bis", `${time} Uhr.`],
  startsAgain: (time) => `Um ${time} Uhr fängt es wieder an.`,
  thenDry: (until) => `Danach ist es bis mindestens ${until} Uhr trocken.`,
  wasDry: ["Da war", "es trocken."],
  willBeDry: ["Dann ist", "es trocken."],
  rainStarted: (time) => `Um ${time} Uhr fing es an zu regnen.`,
  rainStarts: (time) => `Um ${time} Uhr fängt es an zu regnen.`,
  shower: {
    licht: "Leichter Schauer,",
    matig: "Mäßiger Schauer,",
    zwaar: "Starker Schauer,",
  },
  showerAmount: (mm) => `${mm} mm/h.`,
  peak: "Das ist der stärkste Moment.",
  dryAt: (time) => `Ab ${time} Uhr ist es trocken.`,
  short: {
    dryAtLeast: (until) => `Bis mindestens ${until} trocken`,
    dry: (time) => `Trocken bis ${time}`,
    rain: (time) => `Regen bis ${time}`,
    rainAtLeast: (until) => `Bis mindestens ${until} Regen`,
  },
  // "Regen" is a noun and keeps its capital.
  inPlace: (headline) =>
    headline.startsWith("Regen") ? headline : lowerFirst(headline),
};

export const answerTexts: Texts<AnswerTexts> = { nl, en, fr, de };
