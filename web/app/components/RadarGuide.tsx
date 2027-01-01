import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { Link } from "~/i18n/Link";
import { useSite } from "~/i18n/SiteContext";
import { homeTexts, introOf } from "~/i18n/texts/home";
import { radarTexts } from "~/i18n/texts/radar";
import { STORES } from "~/lib/app-link";
import { SectionHead } from "./parts";

const link = "link flex min-h-11 w-fit items-center text-sm font-medium";

export function RadarGuide({ index }: { index: string }) {
  const t = useTexts(homeTexts).guide;
  const { intro } = introOf(useLanguage(), useSite());
  const { radar } = useTexts(radarTexts);
  return (
    <section
      id="radaruitleg"
      aria-labelledby="radaruitleg-kop"
      className="wrap pt-10 lg:pt-28"
    >
      <SectionHead
        id="radaruitleg-kop"
        index={index}
        title={radar}
        aside="KNMI"
      />
      <div className="grid gap-6 pt-6 lg:grid-cols-[432px_1fr] lg:gap-x-[138px] lg:pt-12">
        <div>
          <h3 className="display text-[40px] lg:text-[56px]">{t.title}</h3>
          <div className="pt-3.5 lg:pt-6">
            {STORES.map(({ os, href }) => (
              <a key={os} href={href} className={link}>
                {t.app(os === "ios" ? "iPhone" : "Android")}
              </a>
            ))}
          </div>
        </div>
        <div className="grid max-w-[600px] content-start gap-4">
          <p className="lg:text-lg">{intro}</p>
          <h3 className="title text-xl">{t.howTitle}</h3>
          <p>{t.how}</p>
          <p>{t.bars}</p>
          <div>
            <Link to="/kennis/regenradar" className={link}>
              {t.reliable}
            </Link>
            <Link to="/privacy" className={link}>
              {t.location}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
