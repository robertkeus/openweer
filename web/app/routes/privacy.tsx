import type { Route } from "./+types/privacy";
import { LegalPage } from "~/components/LegalPage";
import { privacyTexts, PRIVACY_UPDATED } from "~/content/legal/privacy";
import { useTexts } from "~/i18n/LanguageContext";
import { langOf } from "~/i18n/paths";
import { pageMeta } from "~/lib/seo";

export function meta({ location }: Route.MetaArgs) {
  const lang = langOf(location.pathname);
  return pageMeta({ ...privacyTexts[lang].meta, path: "/privacy", lang });
}

export default function Privacy() {
  return <LegalPage text={useTexts(privacyTexts)} updated={PRIVACY_UPDATED} />;
}
