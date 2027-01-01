import { useLanguage } from "~/i18n/LanguageContext";
import { SITE_NAME, type Texts } from "~/i18n/languages";
import { Link } from "~/i18n/Link";
import { LanguageSwitcher } from "~/i18n/LanguageSwitcher";
import { useCountry } from "~/i18n/SiteContext";
import { siteTexts } from "~/i18n/texts/site";
import { DEFAULT_LOCATION } from "~/lib/locations";

const REPO = "https://github.com/robertkeus/OpenRainRadar";

type FooterTexts = (typeof siteTexts)["nl"];

interface Column {
  title: string;
  links: { label: string; to: string }[];
}

const columnsIn = ({ footer, menu }: FooterTexts, city: string): Column[] => [
  {
    title: footer.weather,
    links: [
      { label: menu.radar, to: "/" },
      { label: menu.events, to: "/evenementen" },
      { label: menu.knowledge, to: "/kennis" },
      { label: footer.allPlaces, to: `/locatie/${city}#plaatsen` },
    ],
  },
  {
    title: footer.project,
    links: [
      { label: "GitHub", to: REPO },
      { label: footer.api, to: "/docs" },
      { label: footer.license, to: `${REPO}/blob/main/LICENSE` },
    ],
  },
  {
    title: footer.legal,
    links: [
      { label: footer.privacy, to: "/privacy" },
      { label: footer.terms, to: "/terms" },
      { label: footer.dataLicense, to: `${REPO}/blob/main/DATA_LICENSE.md` },
    ],
  },
];

const LINK =
  "min-h-11 items-center text-sm font-medium hover:underline lg:min-h-[31px]";

/** What makes each name exactly as wide as the page. */
const NAME_SIZE: Texts<number> = {
  nl: 0.2225,
  en: 0.1488,
  fr: 0.2225,
  de: 0.1385,
};

/** Black in both themes. Credits first (KNMI, DWD and the Met Office require them), name last. */
export function SiteFooter() {
  const lang = useLanguage();
  const siteName = SITE_NAME[lang];
  const texts = siteTexts[lang];
  const t = texts.footer;
  const city = DEFAULT_LOCATION[useCountry()].slug;
  return (
    <footer className="mt-auto overflow-hidden bg-deep text-on-deep">
      <div className="wrap grid gap-x-6 gap-y-10 pb-10 pt-8 lg:grid-cols-[1fr_204px_204px_204px] lg:pb-16 lg:pt-14">
        <div>
          <p className="label hidden pb-2.5 text-deep-muted lg:block">
            {t.source}
          </p>
          <p className="title max-w-[546px] text-xl lg:text-[28px]">
            {t.data}{" "}
            <a
              href="https://www.knmi.nl"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              KNMI
            </a>{" "}
            {t.and}{" "}
            <a
              href="https://www.dwd.de"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              Deutscher Wetterdienst
            </a>
            {t.adapted}{" "}
            <a
              href={t.licenseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap hover:underline"
            >
              CC BY 4.0
            </a>
            , ©{" "}
            <a
              href="https://www.metoffice.gov.uk"
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap hover:underline"
            >
              Met Office
            </a>
            {t.adapted}{" "}
            <a
              href={t.shareAlikeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap hover:underline"
            >
              CC BY-SA 4.0
            </a>
            {t.promise}
          </p>
          <p
            aria-hidden="true"
            className="label hidden pb-1 pt-8 text-deep-muted lg:block"
          >
            {texts.language}
          </p>
          <LanguageSwitcher
            className="max-lg:pt-4"
            linkClassName={`flex ${LINK}`}
          />
        </div>
        <nav
          aria-label={t.label}
          className="grid grid-cols-2 gap-x-4 gap-y-8 lg:col-span-3 lg:grid-cols-3 lg:gap-x-6"
        >
          {columnsIn(texts, city).map((c) => (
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
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="wrap">
        <p
          aria-hidden="true"
          className="display h-[0.95em] whitespace-nowrap border-t border-deep-line pt-[0.1em] tracking-[-0.055em] [text-indent:-0.043em]"
          style={{
            fontSize: `calc((100vw - 2 * var(--gutter)) * ${NAME_SIZE[lang]})`,
          }}
        >
          {siteName}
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
