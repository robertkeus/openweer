import type { Route } from "./+types/docs";
import { JsonLd } from "~/components/JsonLd";
import { LegalPage } from "~/components/LegalPage";
import { docsTexts, DOCS_UPDATED } from "~/content/docs";
import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { langOfPage } from "~/i18n/site";
import { apiNode, pageMeta, siteNodes } from "~/lib/seo";

export function meta({ location, matches }: Route.MetaArgs) {
  const lang = langOfPage({ location, matches });
  return pageMeta({ ...docsTexts[lang].meta, path: "/docs", lang });
}

export default function Docs() {
  const lang = useLanguage();
  const text = useTexts(docsTexts);
  const api = apiNode({ ...text.meta, path: "/docs", lang });
  return (
    <>
      <JsonLd nodes={[...siteNodes(lang), api]} />
      <LegalPage text={text} updated={DOCS_UPDATED} />
    </>
  );
}
