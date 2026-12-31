import type { Lang } from "~/i18n/languages";
import { de } from "./de";
import { en } from "./en";
import { fr } from "./fr";
import { nl, type TermTexts } from "./nl";
import type { Term } from "./term";

export type { Term } from "./term";

const TRANSLATIONS: Record<Exclude<Lang, "nl">, TermTexts> = { en, fr, de };

/** All terms in one language, in the order of the Dutch list. */
export function termsIn(lang: Lang): readonly Term[] {
  if (lang === "nl") return nl;
  return nl.map((term) => ({ ...term, ...TRANSLATIONS[lang][term.id] }));
}
