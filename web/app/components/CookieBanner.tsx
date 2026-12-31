/**
 * Asks once whether we may measure visits. Reopened from the footer. On
 * desktop it hangs over the map, so the timeline and zoom buttons stay free.
 */

import { useEffect } from "react";
import { useLocation } from "react-router";
import { useTexts } from "~/i18n/LanguageContext";
import { Link } from "~/i18n/Link";
import { siteTexts } from "~/i18n/texts/site";
import { type Consent, setConsent, trackPage } from "~/lib/analytics";

const REFUSE_ID = "cookies-refuse";

export function CookieBanner() {
  const { pathname } = useLocation();
  const t = useTexts(siteTexts).cookies;
  useEffect(trackPage, [pathname]);

  const choose = (choice: Consent) => {
    setConsent(choice);
    trackPage();
  };

  return (
    <aside
      aria-label="Cookies"
      className="fixed inset-x-0 bottom-0 z-40 hidden gap-4 border-t border-ink bg-bg px-[var(--gutter)] pb-[max(20px,env(safe-area-inset-bottom))] pt-5 in-data-[consent=ask]:grid sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[432px] sm:border sm:p-6 lg:bottom-auto lg:right-[calc(var(--gutter)+72px)] lg:top-[calc(var(--header)+16px)]"
    >
      <p className="text-sm">
        {t.text}{" "}
        <Link to="/privacy" className="link">
          {t.more}
        </Link>
      </p>
      <div className="grid grid-cols-2 gap-3">
        <button
          id={REFUSE_ID}
          type="button"
          className="btn justify-center"
          onClick={() => choose("no")}
        >
          {t.refuse}
        </button>
        <button
          type="button"
          className="btn justify-center"
          onClick={() => choose("yes")}
        >
          {t.allow}
        </button>
      </div>
    </aside>
  );
}

/** Footer entry, so a choice is as easy to change as it was to make. */
export function CookieSettings({ className }: { className: string }) {
  return (
    <button
      type="button"
      className={`hidden cursor-pointer in-data-consent:flex ${className}`}
      onClick={() => {
        document.documentElement.dataset.consent = "ask";
        document.getElementById(REFUSE_ID)?.focus();
      }}
    >
      Cookies
    </button>
  );
}
