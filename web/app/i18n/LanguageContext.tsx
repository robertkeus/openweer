import { createContext, use } from "react";
import { DEFAULT_LANG, type Lang, type Texts } from "./languages";

/** Set once in root.tsx, from the address. */
export const LanguageContext = createContext<Lang>(DEFAULT_LANG);

export function useLanguage(): Lang {
  return use(LanguageContext);
}

/** The texts of one area in the language of the page. */
export function useTexts<T>(texts: Texts<T>): T {
  return texts[useLanguage()];
}
