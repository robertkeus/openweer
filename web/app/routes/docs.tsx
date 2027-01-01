import type { Route } from "./+types/docs";
import { LegalPage } from "~/components/LegalPage";
import { docsTexts, DOCS_UPDATED } from "~/content/docs";
import { useTexts } from "~/i18n/LanguageContext";
import { langOfPage } from "~/i18n/site";
import { pageMeta } from "~/lib/seo";

export function meta({ location, matches }: Route.MetaArgs) {
  const lang = langOfPage({ location, matches });
  return pageMeta({ ...docsTexts[lang].meta, path: "/docs", lang });
}

export default function Docs() {
  return <LegalPage text={useTexts(docsTexts)} updated={DOCS_UPDATED} />;
}
