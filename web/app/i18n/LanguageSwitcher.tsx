/** The same page in the other languages, each under its own name. */

import { Link, useLocation } from "react-router";
import { useLanguage, useTexts } from "./LanguageContext";
import { LANGUAGE } from "./languages";
import { barePath, translationsOf } from "./paths";
import { siteTexts } from "./texts/site";

export function LanguageSwitcher({
  className = "",
  linkClassName,
}: {
  className?: string;
  linkClassName: string;
}) {
  const current = useLanguage();
  const t = useTexts(siteTexts);
  const { pathname, search } = useLocation();
  return (
    <nav aria-label={t.language} className={className}>
      <ul className="flex flex-wrap gap-x-5">
        {translationsOf(barePath(pathname)).map(({ lang, path }) => (
          <li key={lang}>
            <Link
              to={path + search}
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
