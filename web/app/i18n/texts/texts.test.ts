/** TypeScript checks that no text is missing; this checks that none is empty. */

import { describe, expect, it } from "vitest";
import { LANGUAGES, type Lang, type Texts } from "../languages";
import { answerTexts } from "./answer";
import { askTexts } from "./ask";
import { daysTexts } from "./days";
import { eventsTexts } from "./events";
import { homeTexts } from "./home";
import { knowledgeTexts } from "./knowledge";
import { placeTexts } from "./place";
import { radarTexts } from "./radar";
import { siteTexts } from "./site";

const AREAS: Record<string, Texts<object>> = {
  answer: answerTexts,
  ask: askTexts,
  days: daysTexts,
  events: eventsTexts,
  home: homeTexts,
  knowledge: knowledgeTexts,
  place: placeTexts,
  radar: radarTexts,
  site: siteTexts,
};

/** Every text with its key: { "footer.legal": "Juridisch", … } */
function leaves(value: unknown, key = ""): [string, unknown][] {
  return value !== null && typeof value === "object"
    ? Object.entries(value).flatMap(([k, v]) =>
        leaves(v, key ? `${key}.${k}` : k),
      )
    : [[key, value]];
}

const translations = LANGUAGES.filter((lang) => lang !== "nl");

describe.each(Object.entries(AREAS))("the texts of %s", (_, texts) => {
  it.each(translations)("are complete in %s", (lang: Lang) => {
    const dutch = leaves(texts.nl).map(([key]) => key);
    expect(leaves(texts[lang]).map(([key]) => key)).toEqual(dutch);
  });

  it.each(LANGUAGES)("are never empty in %s", (lang) => {
    const empty = leaves(texts[lang]).filter(
      ([, text]) => typeof text === "string" && text.trim() === "",
    );
    expect(empty).toEqual([]);
  });
});
