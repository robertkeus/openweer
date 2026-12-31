import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { siteTexts } from "~/i18n/texts/site";
import type { LegalText } from "~/content/legal/legal-text";
import { formatFullDate } from "~/lib/format";
import { Clauses } from "./Clauses";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

interface Props {
  text: LegalText;
  /** yyyy-MM-dd */
  updated: string;
}

/** Privacy, terms and docs. */
export function LegalPage({ text, updated }: Props) {
  const lang = useLanguage();
  const t = useTexts(siteTexts);
  return (
    <>
      <SiteHeader />
      <main className="wrap pb-12 lg:pb-[120px]">
        <div className="grid gap-3 pb-8 pt-6 lg:grid-cols-[1fr_432px] lg:items-end lg:gap-6 lg:py-[72px]">
          <h1 className="display text-[56px] lg:text-[132px]">{text.title}</h1>
          <div className="grid gap-2.5 lg:pb-3.5">
            <p className="title max-w-[300px] text-xl lg:max-w-none lg:text-[28px]">
              {text.lead}
            </p>
            <p className="label text-muted">
              {t.lastUpdated} {formatFullDate(updated, lang)}
            </p>
          </div>
        </div>
        <Clauses clauses={text.clauses} />
      </main>
      <SiteFooter />
    </>
  );
}
