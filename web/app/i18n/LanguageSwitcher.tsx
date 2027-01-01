/** The same page in the other languages, each under its own name. */

import { Link, useLocation } from "react-router";
import { useLanguage, useTexts } from "./LanguageContext";
import { LANGUAGE, LANGUAGES } from "./languages";
import { barePath } from "./paths";
import { hrefOn } from "./site";
import { useSite } from "./SiteContext";
import { siteTexts } from "./texts/site";

export function LanguageSwitcher({
  className = "",
  linkClassName,
}: {
  className?: string;
  linkClassName: string;
}) {
  const current = useLanguage();
  const site = useSite();
  const t = useTexts(siteTexts);
  const { pathname, search } = useLocation();
  return (
    <nav aria-label={t.language} className={className}>
      <ul className="flex flex-wrap gap-x-5">
        {LANGUAGES.map((lang) => (
          <li key={lang}>
            <Link
              to={hrefOn(site, lang, barePath(pathname) + search)}
              lang={lang}
              hrefLang={lang}
              aria-current={lang === current ? "true" : undefined}
              className={`${linkClassName} aria-[current]:underline aria-[current]:underline-offset-4`}
            >
              {LANGUAGE[lang].name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
