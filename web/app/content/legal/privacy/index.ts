import type { LegalText } from "../legal-text";
import type { Texts } from "~/i18n/languages";
import { de } from "./de";
import { en } from "./en";
import { fr } from "./fr";
import { nl } from "./nl";

export const privacyTexts: Texts<LegalText> = { nl, en, fr, de };

/** Changes when the Dutch text does, as yyyy-MM-dd. */
export const PRIVACY_UPDATED = "2026-12-27";
