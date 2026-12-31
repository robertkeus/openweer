/** The sentences people come for, in every language. */

import { describe, expect, it } from "vitest";
import { LANGUAGES, type Lang } from "~/i18n/languages";
import { answerAt, answerNow, shortAnswer } from "./answer";
import type { RainSample } from "./api";

/** 14:20 in Amsterdam; one value per 5 minutes for two hours. */
const NOW = Date.UTC(2027, 6, 20, 12, 20);
const series = (wet: Record<number, number>): RainSample[] =>
  Array.from({ length: 25 }, (_, i) => ({
    minutes_ahead: i * 5,
    mm_per_h: wet[i * 5] ?? 0,
    valid_at: new Date(NOW + i * 300_000).toISOString(),
  }));
const always = Object.fromEntries(
  Array.from({ length: 25 }, (_, i) => [i * 5, 1]),
);

const SITUATIONS = {
  dry: series({}),
  starting: series({ 115: 0.4, 120: 0.6 }),
  stopping: series({ 0: 2, 5: 3, 10: 1 }),
  passing: series({ 25: 0.3, 30: 1.6, 35: 4.3, 40: 5.2, 45: 3.9, 50: 0.4 }),
  raining: series(always),
};

const said = (lang: Lang) =>
  Object.fromEntries(
    Object.entries(SITUATIONS).map(([name, samples]) => {
      const answer = answerNow(samples, lang);
      return [
        name,
        [
          answer?.headline.join(" "),
          answer?.detail,
          shortAnswer(samples, lang),
        ],
      ];
    }),
  );

const EXPECTED: Record<Lang, ReturnType<typeof said>> = {
  nl: {
    dry: [
      "Het blijft droog.",
      "Zeker tot 16:20 valt er geen regen.",
      "Zeker tot 16:20 droog",
    ],
    starting: [
      "Droog tot 16:15.",
      "Daarna een lichte bui, het hardst rond 16:20. Het blijft zeker tot 16:20 nat.",
      "Droog tot 16:15",
    ],
    stopping: [
      "Regen tot 14:35.",
      "Het hardst rond 14:25, met 3,0 mm per uur. Daarna is het droog, zeker tot 16:20.",
      "Regen tot 14:35",
    ],
    passing: [
      "Droog tot 14:45.",
      "Daarna een zware bui van een half uur, het hardst rond 15:00. Vanaf 15:15 is het weer droog.",
      "Droog tot 14:45",
    ],
    raining: [
      "Het blijft regenen.",
      "Zeker tot 16:20. Het hardst rond 14:20, met 1,0 mm per uur.",
      "Zeker tot 16:20 regen",
    ],
  },
  en: {
    dry: [
      "It stays dry.",
      "No rain until at least 16:20.",
      "Dry until at least 16:20",
    ],
    starting: [
      "Dry until 16:15.",
      "Then a light shower, heaviest around 16:20. It stays wet until at least 16:20.",
      "Dry until 16:15",
    ],
    stopping: [
      "Rain until 14:35.",
      "Heaviest around 14:25, at 3.0 mm per hour. Then it’s dry until at least 16:20.",
      "Rain until 14:35",
    ],
    passing: [
      "Dry until 14:45.",
      "Then a heavy shower for half an hour, heaviest around 15:00. Dry again from 15:15.",
      "Dry until 14:45",
    ],
    raining: [
      "It keeps raining.",
      "Until at least 16:20. Heaviest around 14:20, at 1.0 mm per hour.",
      "Rain until at least 16:20",
    ],
  },
  fr: {
    dry: [
      "Le temps reste sec.",
      "Pas de pluie au moins jusqu’à 16:20.",
      "Sec au moins jusqu’à 16:20",
    ],
    starting: [
      "Sec jusqu’à 16:15.",
      "Ensuite une averse légère, au plus fort vers 16:20. Le temps reste pluvieux au moins jusqu’à 16:20.",
      "Sec jusqu’à 16:15",
    ],
    stopping: [
      "Pluie jusqu’à 14:35.",
      "Le plus fort vers 14:25, avec 3,0 mm par heure. Ensuite, il fait sec au moins jusqu’à 16:20.",
      "Pluie jusqu’à 14:35",
    ],
    passing: [
      "Sec jusqu’à 14:45.",
      "Ensuite une forte averse pendant une demi-heure, au plus fort vers 15:00. De nouveau sec à partir de 15:15.",
      "Sec jusqu’à 14:45",
    ],
    raining: [
      "Il continue de pleuvoir.",
      "Au moins jusqu’à 16:20. Le plus fort vers 14:20, avec 1,0 mm par heure.",
      "Pluie au moins jusqu’à 16:20",
    ],
  },
  de: {
    dry: [
      "Es bleibt trocken.",
      "Bis mindestens 16:20 Uhr fällt kein Regen.",
      "Bis mindestens 16:20 trocken",
    ],
    starting: [
      "Trocken bis 16:15 Uhr.",
      "Danach ein leichter Schauer, am stärksten gegen 16:20 Uhr. Es bleibt bis mindestens 16:20 Uhr nass.",
      "Trocken bis 16:15",
    ],
    stopping: [
      "Regen bis 14:35 Uhr.",
      "Am stärksten gegen 14:25 Uhr mit 3,0 mm pro Stunde. Danach ist es bis mindestens 16:20 Uhr trocken.",
      "Regen bis 14:35",
    ],
    passing: [
      "Trocken bis 14:45 Uhr.",
      "Danach ein starker Schauer, der eine halbe Stunde dauert, am stärksten gegen 15:00 Uhr. Ab 15:15 Uhr ist es wieder trocken.",
      "Trocken bis 14:45",
    ],
    raining: [
      "Es regnet weiter.",
      "Bis mindestens 16:20 Uhr. Am stärksten gegen 14:20 Uhr mit 1,0 mm pro Stunde.",
      "Bis mindestens 16:20 Regen",
    ],
  },
};

describe.each(LANGUAGES)("the answer in %s", (lang) => {
  it("says it dry, starting, stopping, passing and raining", () => {
    expect(said(lang)).toEqual(EXPECTED[lang]);
  });

  it("is unknown without a nowcast", () => {
    expect(answerNow([], lang)).toBeNull();
    expect(shortAnswer([], lang)).toBeNull();
  });
});

describe("answerAt", () => {
  const samples = SITUATIONS.passing;

  it.each([
    ["nl", "Zware bui, 5,2 mm/u."],
    ["en", "Heavy shower, 5.2 mm/h."],
    ["fr", "Forte averse, 5,2 mm/h."],
    ["de", "Starker Schauer, 5,2 mm/h."],
  ] as const)("names the shower in %s", (lang, headline) => {
    expect(answerAt(samples, samples[8], lang).headline.join(" ")).toBe(
      headline,
    );
  });
});
