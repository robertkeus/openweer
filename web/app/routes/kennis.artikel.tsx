import { data } from "react-router";
import type { Route } from "./+types/kennis.artikel";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { type Clause, Clauses } from "~/components/Clauses";
import { JsonLd } from "~/components/JsonLd";
import { ArticleBlock } from "~/components/RichText";
import { SiteFooter } from "~/components/SiteFooter";
import { SiteHeader } from "~/components/SiteHeader";
import { findArticle, relatedArticles } from "~/content/kennis.server";
import type { Article } from "~/content/kennis.server/article";
import type { Lang } from "~/i18n/languages";
import { useLanguage } from "~/i18n/LanguageContext";
import { Link } from "~/i18n/Link";
import { langOfPage, langOfRequest } from "~/i18n/site";
import { knowledgeTexts } from "~/i18n/texts/knowledge";
import { formatFullDate } from "~/lib/format";
import { knowledgeMarkdown } from "~/lib/kennis-response.server";
import {
  articleMeta,
  articleNodes,
  articlePath,
  crumbsTo,
  GLOSSARY_PATH,
} from "~/lib/kennis-seo";

export const middleware = [knowledgeMarkdown];

export function meta({ data: loaderData, location, matches }: Route.MetaArgs) {
  const lang = langOfPage({ location, matches });
  return loaderData
    ? articleMeta(loaderData.article, lang)
    : [{ title: knowledgeTexts[lang].missing }];
}

export function loader({ params, request }: Route.LoaderArgs) {
  const lang = langOfRequest(request);
  const article = findArticle(params.slug, lang);
  if (!article) throw data("Artikel onbekend", { status: 404 });
  const related = relatedArticles(article, lang).map(({ slug, heading }) => ({
    path: articlePath(slug),
    heading,
  }));
  return { article, related };
}

export default function KennisArtikel({ loaderData }: Route.ComponentProps) {
  const { article, related } = loaderData;
  const lang = useLanguage();
  return (
    <>
      <SiteHeader active="kennis" />
      <main className="wrap pb-12 lg:pb-[120px]">
        <JsonLd nodes={articleNodes(article, lang)} />
        <div className="pt-5 lg:pt-10">
          <Breadcrumbs
            crumbs={crumbsTo(article.name, articlePath(article.slug), lang)}
          />
        </div>
        <div className="grid gap-6 pb-10 pt-6 lg:grid-cols-[1fr_648px] lg:gap-6 lg:pb-20 lg:pt-10">
          <h1 className="display text-balance text-[clamp(2.25rem,11vw,48px)] hyphens-auto lg:text-[64px]">
            {article.heading}
          </h1>
          <div className="grid content-start gap-4">
            <p className="title text-xl lg:text-[28px]">{article.answer}</p>
            <p className="label text-muted">
              {knowledgeTexts[lang].byline}{" "}
              <time dateTime={article.updated}>
                {formatFullDate(article.updated, lang)}
              </time>
            </p>
          </div>
        </div>
        <Clauses clauses={clausesOf(article, related, lang)} />
      </main>
      <SiteFooter />
    </>
  );
}

function clausesOf(
  article: Article,
  related: { path: string; heading: string }[],
  lang: Lang,
): Clause[] {
  const t = knowledgeTexts[lang];
  return [
    ...article.sections.map((section) => ({
      title: section.heading,
      body: section.body.map((block, i) => (
        <ArticleBlock key={i} block={block} />
      )),
    })),
    {
      title: t.questions,
      body: article.questions.map((item) => (
        <div key={item.question}>
          <h3>{item.question}</h3>
          <p>{item.answer}</p>
        </div>
      )),
    },
    {
      title: t.sources,
      body: (
        <ul>
          {article.sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="noopener noreferrer">
                {source.label}
              </a>
            </li>
          ))}
        </ul>
      ),
    },
    {
      title: t.readNext,
      body: (
        <ul>
          {related.map((other) => (
            <li key={other.path}>
              <Link to={other.path}>{other.heading}</Link>
            </li>
          ))}
          <li>
            <Link to={GLOSSARY_PATH}>{t.glossary.link}</Link>
          </li>
        </ul>
      ),
    },
  ];
}
