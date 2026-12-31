import { Link } from "react-router";
import { CookieSettings } from "./CookieBanner";

const REPO = "https://github.com/robertkeus/openweer";

const COLUMNS: { title: string; links: { label: string; to: string }[] }[] = [
  {
    title: "Weer",
    links: [
      { label: "Radar", to: "/" },
      { label: "Evenementen", to: "/evenementen" },
      { label: "Kennis", to: "/kennis" },
      { label: "Alle plaatsen", to: "/locatie/amsterdam#plaatsen" },
    ],
  },
  {
    title: "Project",
    links: [
      { label: "GitHub", to: REPO },
      { label: "API en MCP", to: "/docs" },
      { label: "MIT-licentie", to: `${REPO}/blob/main/LICENSE` },
    ],
  },
  {
    title: "Juridisch",
    links: [
      { label: "Privacy", to: "/privacy" },
      { label: "Voorwaarden", to: "/terms" },
      { label: "Datalicentie", to: `${REPO}/blob/main/DATA_LICENSE.md` },
    ],
  },
];

const LINK =
  "min-h-11 items-center text-sm font-medium hover:underline lg:min-h-[31px]";

/** Black in both themes. Credits first (KNMI and DWD require them), name last. */
export function SiteFooter() {
  return (
    <footer className="mt-auto overflow-hidden bg-deep text-on-deep">
      <div className="wrap grid gap-x-6 gap-y-10 pb-10 pt-8 lg:grid-cols-[1fr_204px_204px_204px] lg:pb-16 lg:pt-14">
        <div>
          <p className="label hidden pb-2.5 text-deep-muted lg:block">Bron</p>
          <p className="title max-w-[546px] text-xl lg:text-[28px]">
            Weerdata ©{" "}
            <a
              href="https://www.knmi.nl"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              KNMI
            </a>{" "}
            en{" "}
            <a
              href="https://www.dwd.de"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              Deutscher Wetterdienst
            </a>
            , bewerkt,{" "}
            <a
              href="https://creativecommons.org/licenses/by/4.0/deed.nl"
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap hover:underline"
            >
              CC BY 4.0
            </a>
            . Zonder advertenties, zonder account.
          </p>
        </div>
        <nav
          aria-label="Voettekst"
          className="grid grid-cols-2 gap-x-4 gap-y-8 lg:col-span-3 lg:grid-cols-3 lg:gap-x-6"
        >
          {COLUMNS.map((c) => (
            <div key={c.title}>
              <h2 className="label pb-1 text-deep-muted lg:pb-2.5">
                {c.title}
              </h2>
              <ul>
                {c.links.map((l) => (
                  <li key={l.label}>
                    <FooterLink {...l} />
                  </li>
                ))}
                {c.title === "Juridisch" && (
                  <li>
                    <CookieSettings className={LINK} />
                  </li>
                )}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="wrap">
        <p
          aria-hidden="true"
          className="display h-[0.95em] whitespace-nowrap border-t border-deep-line pt-[0.1em] text-[calc((100vw-2*var(--gutter))*0.2225)] tracking-[-0.055em] [text-indent:-0.043em]"
        >
          OpenWeer
        </p>
      </div>
    </footer>
  );
}

function FooterLink({ label, to }: { label: string; to: string }) {
  const className = `flex ${LINK}`;
  return to.startsWith("http") ? (
    <a
      href={to}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {label}
    </a>
  ) : (
    <Link to={to} className={className}>
      {label}
    </Link>
  );
}
