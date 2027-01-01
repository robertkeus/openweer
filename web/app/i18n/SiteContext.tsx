import { createContext, use } from "react";
import { useLanguage } from "./LanguageContext";
import { countryOf, type Site } from "./site";

/** Set once in root.tsx, from the host. */
export const SiteContext = createContext<Site>("copy");

export function useSite(): Site {
  return use(SiteContext);
}

export function useCountry(): "nl" | "be" {
  return countryOf(useSite(), useLanguage());
}
