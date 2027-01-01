import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  redirect,
  Scripts,
  ScrollRestoration,
  useLocation,
  useRouteLoaderData,
} from "react-router";

import type { Route } from "./+types/root";
import "@fontsource-variable/archivo/wght.css";
import "@fontsource-variable/geist-mono/wght.css";
import "@fontsource-variable/inter/wght.css";
import "./app.css";
import { AppLink } from "./components/AppLink";
import { CookieBanner } from "./components/CookieBanner";
import { Icon } from "./components/icons";
import { SiteHeader } from "./components/SiteHeader";
import { LanguageContext, useLanguage, useTexts } from "./i18n/LanguageContext";
import { LANGUAGE } from "./i18n/languages";
import { barePath } from "./i18n/paths";
import { hrefOn, langOfPage, langOn, pageUrl, siteOf } from "./i18n/site";
import { SiteContext, useSite } from "./i18n/SiteContext";
import { siteTexts } from "./i18n/texts/site";
import { CONSENT_SCRIPT } from "./lib/analytics";
import { APP_LINK_SCRIPT } from "./lib/app-link";
import { SITE_NAME, withoutTrailingSlash } from "./lib/seo";
import { ANTI_FOUC_SCRIPT } from "./lib/theme";

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "apple-touch-icon", href: "/icon-192.png" },
  { rel: "manifest", href: "/manifest.webmanifest" },
];

export const meta: Route.MetaFunction = ({ location, matches }) => {
  const lang = langOfPage({ location, matches });
  const { title, description } = siteTexts[lang];
  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: SITE_NAME },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:locale", content: LANGUAGE[lang].openGraph },
  ];
};

/**
 * One address per page: /kennis/ goes to /kennis for good, openweer.nl/en to
 * openrainradar.com, and openregenradar.de/de to openregenradar.de.
 */
export function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const path = withoutTrailingSlash(url.pathname);
  const site = siteOf(url.hostname);
  const lang = langOn(site, path);
  const page = barePath(path);
  // A data request comes from a page that is already open; it has no address.
  if (!path.endsWith(".data") && hrefOn(site, lang, page) !== path)
    throw redirect(pageUrl(lang, page, site) + url.search, 301);
  if (path !== url.pathname) throw redirect(`${path}${url.search}`, 301);
  return { site };
}

// The address of a page opened by a link on the site is always right.
export const shouldRevalidate = () => false;

export function Layout({ children }: { children: React.ReactNode }) {
  const site = useRouteLoaderData<typeof loader>("root")?.site ?? "copy";
  const lang = langOn(site, useLocation().pathname);
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        <meta
          name="theme-color"
          content="#ffffff"
          media="(prefers-color-scheme: light)"
        />
        <meta
          name="theme-color"
          content="#0b0b0b"
          media="(prefers-color-scheme: dark)"
        />
        <Meta />
        <Links />
        {/* Anti-FOUC: set <html class="dark"> before first paint, based on
            stored preference + prefers-color-scheme. Inline so it runs
            synchronously, ahead of hydration. */}
        <script dangerouslySetInnerHTML={{ __html: ANTI_FOUC_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: APP_LINK_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: CONSENT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <SiteContext value={site}>
          <LanguageContext value={lang}>
            <CookieBanner />
            <AppLink />
            {children}
          </LanguageContext>
        </SiteContext>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const lang = useLanguage();
  const site = useSite();
  const t = useTexts(siteTexts).error;
  let title = t.wrong;
  let detail = t.unexpected;
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    title = error.status === 404 ? t.notFound : t.error;
    detail =
      error.status === 404 ? t.notFoundDetail : error.statusText || detail;
  } else if (import.meta.env.DEV && error instanceof Error) {
    detail = error.message;
    stack = error.stack;
  }

  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <>
      <SiteHeader />
      <main className="wrap flex min-h-[calc(100dvh-var(--header)-var(--app-bar))] flex-col pb-10 pt-12 lg:pt-16">
        <h1 className="display text-[clamp(3.4rem,10.8vw,156px)]">
          {notFound ? (
            <>
              {t.nothing[0]}
              <br />
              {t.nothing[1]}
            </>
          ) : (
            title
          )}
        </h1>
        <div className="mt-auto grid gap-6 border-t-2 border-dashed border-rain-0 pt-6 lg:grid-cols-[1fr_432px]">
          <p className="label text-muted">
            {isRouteErrorResponse(error)
              ? `${t.error} ${error.status}`
              : t.error}
          </p>
          <div className="grid gap-6">
            <p>{detail}</p>
            <a href={hrefOn(site, lang, "/")} className="btn">
              {t.toRadar}
              <Icon name="ArrowRight" className="size-[18px]" />
            </a>
          </div>
        </div>
        {stack ? (
          <pre className="mt-8 overflow-x-auto bg-surface p-4 text-xs">
            <code>{stack}</code>
          </pre>
        ) : null}
      </main>
    </>
  );
}
