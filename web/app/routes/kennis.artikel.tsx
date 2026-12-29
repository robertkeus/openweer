import { data, Link } from "react-router";
import type { Route } from "./+types/kennis.artikel";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { type Clause, Clauses } from "~/components/Clauses";
import { JsonLd } from "~/components/JsonLd";
import { ArticleBlock } from "~/components/RichText";
import { SiteFooter } from "~/components/SiteFooter";
import { SiteHeader } from "~/components/SiteHeader";
import { findArticle, relatedArticles } from "~/content/kennis.server";
import type { Article } from "~/content/kennis.server/article";
import { formatFullDate } from "~/lib/format";
import { knowledgeMarkdown } from "~/lib/kennis-response.server";
import {
  articleMeta,
  articleNodes,
  articlePath,
  crumbsTo,
} from "~/lib/kennis-seo";

export const middleware = [knowledgeMarkdown];

export function meta({ data: loaderData }: Route.MetaArgs) {
  return loaderData
    ? articleMeta(loaderData.article)
    : [{ title: "Pagina niet gevonden | OpenWeer" }];
}

export function loader({ params }: Route.LoaderArgs) {
  const article = findArticle(params.slug);
  if (!article) throw data("Artikel onbekend", { status: 404 });
  const related = relatedArticles(article).map(({ slug, heading }) => ({
    path: articlePath(slug),
    heading,
  }));
  return { article, related };
}

export default function KennisArtikel({ loaderData }: Route.ComponentProps) {
  const { article, related } = loaderData;
  return (
    <>
      <SiteHeader active="kennis" />
      <main className="wrap pb-12 lg:pb-[120px]">
        <JsonLd nodes={articleNodes(article)} />
        <div className="pt-5 lg:pt-10">
          <Breadcrumbs
            crumbs={crumbsTo(article.name, articlePath(article.slug))}
          />
        </div>
        <div className="grid gap-6 pb-10 pt-6 lg:grid-cols-[1fr_648px] lg:gap-6 lg:pb-20 lg:pt-10">
          <h1 className="display text-balance text-[clamp(2.25rem,11vw,48px)] hyphens-auto lg:text-[64px]">
            {article.heading}
          </h1>
          <div className="grid content-start gap-4">
            <p className="title text-xl lg:text-[28px]">{article.answer}</p>
            <p className="label text-muted">
              Door OpenWeer, laatst bijgewerkt op{" "}
              <time dateTime={article.updated}>
                {formatFullDate(article.updated)}
              </time>
            </p>
          </div>
        </div>
        <Clauses clauses={clausesOf(article, related)} />
      </main>
      <SiteFooter />
    </>
  );
}

function clausesOf(
  article: Article,
  related: { path: string; heading: string }[],
): Clause[] {
  return [
    ...article.sections.map((section) => ({
      title: section.heading,
      body: section.body.map((block, i) => (
        <ArticleBlock key={i} block={block} />
      )),
    })),
    {
      title: "Veelgestelde vragen",
      body: article.questions.map((item) => (
        <div key={item.question}>
          <h3>{item.question}</h3>
          <p>{item.answer}</p>
        </div>
      )),
    },
    {
      title: "Bronnen",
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
      title: "Lees ook",
      body: (
        <ul>
          {related.map((other) => (
            <li key={other.path}>
              <Link to={other.path}>{other.heading}</Link>
            </li>
          ))}
          <li>
            <Link to="/kennis/begrippen">Weerbegrippen uitgelegd</Link>
          </li>
        </ul>
      ),
    },
  ];
}
