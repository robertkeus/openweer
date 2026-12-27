/**
 * Asks once whether we may measure visits. Reopened from the footer. On
 * desktop it hangs over the map, so the timeline and zoom buttons stay free.
 */

import { useEffect } from "react";
import { Link, useLocation } from "react-router";
import { type Consent, setConsent, trackPage } from "~/lib/analytics";

const REFUSE_ID = "cookies-refuse";

export function CookieBanner() {
  const { pathname } = useLocation();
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
        Mogen we met Google Analytics meten welke pagina’s je bekijkt? Zo zien
        we wat er beter kan. Daar zijn cookies voor nodig.{" "}
        <Link to="/privacy" className="link">
          Lees meer
        </Link>
      </p>
      <div className="grid grid-cols-2 gap-3">
        <button
          id={REFUSE_ID}
          type="button"
          className="btn justify-center"
          onClick={() => choose("no")}
        >
          Weigeren
        </button>
        <button
          type="button"
          className="btn justify-center"
          onClick={() => choose("yes")}
        >
          Toestaan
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
