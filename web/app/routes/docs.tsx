import type { Route } from "./+types/docs";
import { LegalPage } from "~/components/LegalPage";
import { docsTexts, DOCS_UPDATED } from "~/content/docs";
import { useTexts } from "~/i18n/LanguageContext";
import { langOf } from "~/i18n/paths";
import { pageMeta } from "~/lib/seo";

export function meta({ location }: Route.MetaArgs) {
  const lang = langOf(location.pathname);
  return pageMeta({ ...docsTexts[lang].meta, path: "/docs", lang });
}

export default function Docs() {
  return <LegalPage text={useTexts(docsTexts)} updated={DOCS_UPDATED} />;
}
