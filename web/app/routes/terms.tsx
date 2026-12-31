import type { Route } from "./+types/terms";
import { LegalPage } from "~/components/LegalPage";
import { termsTexts, TERMS_UPDATED } from "~/content/legal/terms";
import { useTexts } from "~/i18n/LanguageContext";
import { langOf } from "~/i18n/paths";
import { pageMeta } from "~/lib/seo";

export function meta({ location }: Route.MetaArgs) {
  const lang = langOf(location.pathname);
  return pageMeta({ ...termsTexts[lang].meta, path: "/terms", lang });
}

export default function Terms() {
  return <LegalPage text={useTexts(termsTexts)} updated={TERMS_UPDATED} />;
}
