import type { LegalText } from "~/content/legal/legal-text";
import type { Texts } from "~/i18n/languages";
import { de } from "./de";
import { en } from "./en";
import { fr } from "./fr";
import { nl } from "./nl";

export const docsTexts: Texts<LegalText> = { nl, en, fr, de };

/** Changes when the Dutch text does, as yyyy-MM-dd. */
export const DOCS_UPDATED = "2026-12-27";
