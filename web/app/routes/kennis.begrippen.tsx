import type { Route } from "./+types/kennis.begrippen";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { JsonLd } from "~/components/JsonLd";
import { SiteFooter } from "~/components/SiteFooter";
import { SiteHeader } from "~/components/SiteHeader";
import { findArticle, GLOSSARY_UPDATED } from "~/content/kennis.server";
import { termsIn } from "~/content/kennis.server/glossary";
import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { Link } from "~/i18n/Link";
import { langOfPage, langOfRequest } from "~/i18n/site";
import { knowledgeTexts } from "~/i18n/texts/knowledge";
import { formatFullDate } from "~/lib/format";
import { knowledgeMarkdown } from "~/lib/kennis-response.server";
import {
  articlePath,
  crumbsTo,
  GLOSSARY_PATH,
  glossaryNodes,
  markdownAlternate,
} from "~/lib/kennis-seo";
import { pageMeta } from "~/lib/seo";

export const middleware = [knowledgeMarkdown];

export function meta({ location, matches }: Route.MetaArgs) {
  const lang = langOfPage({ location, matches });
  const { title, description } = knowledgeTexts[lang].glossary;
  return [
    ...pageMeta({ title, description, path: GLOSSARY_PATH, lang }),
    markdownAlternate(GLOSSARY_PATH, lang),
  ];
}

export function loader({ request }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  const terms = termsIn(lang)
    .map((term) => {
      const article = term.article
        ? findArticle(term.article, lang)
        : undefined;
      return {
        ...term,
        more: article && {
          name: article.name,
          path: articlePath(article.slug),
        },
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, lang));
  return { terms, updated: GLOSSARY_UPDATED };
}

export default function Begrippen({ loaderData }: Route.ComponentProps) {
  const { terms, updated } = loaderData;
  const lang = useLanguage();
  const { glossary: t, updatedOn } = useTexts(knowledgeTexts);
  return (
    <>
      <SiteHeader active="kennis" />
      <main className="wrap pb-12 lg:pb-[120px]">
        <JsonLd nodes={glossaryNodes(terms, lang)} />
        <div className="pt-5 lg:pt-10">
          <Breadcrumbs crumbs={crumbsTo(t.name, GLOSSARY_PATH, lang)} />
        </div>
        <div className="grid gap-4 pb-10 pt-6 lg:grid-cols-[1fr_300px] xl:grid-cols-[1fr_432px] lg:items-end lg:gap-6 lg:pb-20 lg:pt-10">
          <h1 className="display text-[clamp(2.4rem,11vw,56px)] [overflow-wrap:anywhere] lg:text-[min(104px,7.4vw)]">
            {t.heading}.
          </h1>
          <div className="grid gap-3 lg:pb-3">
            <p>{t.intro}</p>
            <p className="label text-muted">
              {updatedOn}{" "}
              <time dateTime={updated}>{formatFullDate(updated, lang)}</time>
            </p>
          </div>
        </div>
        <dl className="border-t border-ink">
          {terms.map((term) => (
            <div
              key={term.id}
              id={term.id}
              className="grid gap-1 border-t border-line py-5 first:border-0 lg:grid-cols-[minmax(0,1fr)_600px] lg:gap-x-6 xl:grid-cols-[318px_600px] xl:gap-x-[138px]"
            >
              <dt className="title text-xl">{term.name}</dt>
              <dd>
                <p>{term.text}</p>
                {term.more ? (
                  <p className="pt-1">
                    <Link
                      to={term.more.path}
                      className="link inline-flex min-h-11 items-center text-sm"
                    >
                      {t.more(term.more.name)}
                    </Link>
                  </p>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
      </main>
      <SiteFooter />
    </>
  );
}
