import type { Route } from "./+types/privacy";
import { LegalPage } from "~/components/LegalPage";
import { privacyTexts, PRIVACY_UPDATED } from "~/content/legal/privacy";
import { useTexts } from "~/i18n/LanguageContext";
import { langOfPage } from "~/i18n/site";
import { pageMeta } from "~/lib/seo";

export function meta({ location, matches }: Route.MetaArgs) {
  const lang = langOfPage({ location, matches });
  return pageMeta({ ...privacyTexts[lang].meta, path: "/privacy", lang });
}

export default function Privacy() {
  return <LegalPage text={useTexts(privacyTexts)} updated={PRIVACY_UPDATED} />;
}
