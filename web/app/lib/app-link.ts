/**
 * Which app store fits this phone. The inline script in root.tsx sets
 * `<html data-app="ios|android">` before first paint; CSS does the rest, so
 * the bar never shifts the page and works on cached HTML.
 */

export const STORAGE_KEY = "openweer-app-link";

export const STORES = [
  {
    os: "ios",
    label: "Download de app in de App Store",
    href: "https://apps.apple.com/app/id6769989014",
  },
  {
    os: "android",
    label: "Download de app op Google Play",
    href: "https://play.google.com/store/apps/details?id=nl.openweer.app",
  },
] as const;

/** iPads call themselves a Macintosh; only their touch points give them away. */
export const APP_LINK_SCRIPT = `(function(){try{if(localStorage.getItem('${STORAGE_KEY}')==='closed')return;var n=navigator,u=n.userAgent;var os=/Android/.test(u)?'android':/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&n.maxTouchPoints>1)?'ios':'';if(os)document.documentElement.dataset.app=os;}catch(e){}})();`;

export function closeAppLink(): void {
  delete document.documentElement.dataset.app;
  window.localStorage.setItem(STORAGE_KEY, "closed");
}
