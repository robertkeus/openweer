/**
 * Google Analytics, only after consent. Until someone says yes, nothing is
 * requested from Google and no cookie is set.
 *
 * The inline script in root.tsx sets `<html data-consent="ask|yes|no">` before
 * first paint, and only on our own sites: a local or self-hosted copy asks
 * nothing and measures nothing.
 */

export type Consent = "yes" | "no";

export const STORAGE_KEY = "openweer-analytics";
const HOSTS = [
  "openweer.nl",
  "openweer.be",
  "openregenradar.de",
  "openrainradar.com",
];
const MEASUREMENT_ID = "G-44XHTQJQE4";
const COOKIES = ["_ga", `_ga_${MEASUREMENT_ID.slice(2)}`];
const ONE_YEAR_S = 365 * 24 * 60 * 60;

declare global {
  interface Window {
    dataLayer?: unknown[];
    [disabled: `ga-disable-${string}`]: boolean;
  }
}

export const CONSENT_SCRIPT = `(function(){if(${JSON.stringify(HOSTS)}.indexOf(location.hostname)<0)return;var c;try{c=localStorage.getItem('${STORAGE_KEY}');}catch(e){}document.documentElement.dataset.consent=c==='yes'||c==='no'?c:'ask';})();`;

export function setConsent(choice: Consent): void {
  document.documentElement.dataset.consent = choice;
  window[`ga-disable-${MEASUREMENT_ID}`] = choice === "no";
  if (choice === "no") {
    for (const name of COOKIES)
      document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${window.location.hostname}`;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Storage is blocked: the choice holds until the next page load.
  }
}

/** Counts the current page, if this visitor allows it. */
export function trackPage(): void {
  if (document.documentElement.dataset.consent !== "yes") return;
  if (!window.dataLayer) loadTag();
  gtag("event", "page_view", {
    page_location: window.location.href,
    page_title: document.title,
  });
}

function loadTag(): void {
  window.dataLayer = [];
  gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  // `set` has to come before `js`. Google's tag ignores these in `config`.
  gtag("set", {
    send_page_view: false,
    cookie_expires: ONE_YEAR_S,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  gtag("js", new Date());
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
  document.head.append(script);
}

/** Google's tag only reads `arguments` objects, not arrays. */
function gtag(..._args: unknown[]): void {
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer?.push(arguments);
}
