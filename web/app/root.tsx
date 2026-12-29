import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  redirect,
  Scripts,
  ScrollRestoration,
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
import { CONSENT_SCRIPT } from "./lib/analytics";
import { APP_LINK_SCRIPT } from "./lib/app-link";
import { withoutTrailingSlash } from "./lib/seo";
import { ANTI_FOUC_SCRIPT } from "./lib/theme";

const SITE_NAME = "OpenWeer";
const SITE_DESCRIPTION =
  "Open weerplatform voor Nederland: regenradar, neerslagverwachting en actuele waarnemingen. Open data van het KNMI.";

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "apple-touch-icon", href: "/icon-192.png" },
  { rel: "manifest", href: "/manifest.webmanifest" },
];

export const meta: Route.MetaFunction = () => [
  { title: `${SITE_NAME} — open weerplatform voor Nederland` },
  { name: "description", content: SITE_DESCRIPTION },
  { property: "og:title", content: SITE_NAME },
  { property: "og:description", content: SITE_DESCRIPTION },
  { property: "og:type", content: "website" },
  { property: "og:locale", content: "nl_NL" },
];

/** One address per page: /kennis/ goes to /kennis for good. */
export function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const path = withoutTrailingSlash(url.pathname);
  if (path !== url.pathname) throw redirect(`${path}${url.search}`, 301);
  return null;
}

// The address of a page opened by a link on the site is always right.
export const shouldRevalidate = () => false;

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" suppressHydrationWarning>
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
        <CookieBanner />
        <AppLink />
        {children}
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
  let title = "Er ging iets mis";
  let detail = "Er deed zich een onverwachte fout voor.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    title = error.status === 404 ? "Pagina niet gevonden" : "Fout";
    detail =
      error.status === 404
        ? "De pagina die je zocht bestaat niet of is verhuisd."
        : error.statusText || detail;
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
              Hier is niets.
              <br />
              Ook geen regen.
            </>
          ) : (
            title
          )}
        </h1>
        <div className="mt-auto grid gap-6 border-t-2 border-dashed border-rain-0 pt-6 lg:grid-cols-[1fr_432px]">
          <p className="label text-muted">
            {isRouteErrorResponse(error) ? `Fout ${error.status}` : "Fout"}
          </p>
          <div className="grid gap-6">
            <p>{detail}</p>
            <a href="/" className="btn">
              Naar de radar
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
