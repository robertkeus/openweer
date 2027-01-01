import type { Route } from "./+types/terms";
import { LegalPage } from "~/components/LegalPage";
import { termsTexts, TERMS_UPDATED } from "~/content/legal/terms";
import { useTexts } from "~/i18n/LanguageContext";
import { langOfPage } from "~/i18n/site";
import { pageMeta } from "~/lib/seo";

export function meta({ location, matches }: Route.MetaArgs) {
  const lang = langOfPage({ location, matches });
  return pageMeta({ ...termsTexts[lang].meta, path: "/terms", lang });
}

export default function Terms() {
  return <LegalPage text={useTexts(termsTexts)} updated={TERMS_UPDATED} />;
}
