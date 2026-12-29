import { Link } from "react-router";
import type { Route } from "./+types/kennis.begrippen";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { JsonLd } from "~/components/JsonLd";
import { SiteFooter } from "~/components/SiteFooter";
import { SiteHeader } from "~/components/SiteHeader";
import { findArticle, GLOSSARY_UPDATED } from "~/content/kennis.server";
import { TERMS } from "~/content/kennis.server/glossary";
import { formatFullDate } from "~/lib/format";
import { knowledgeMarkdown } from "~/lib/kennis-response.server";
import {
  articlePath,
  crumbsTo,
  glossaryNodes,
  KENNIS,
  markdownAlternate,
} from "~/lib/kennis-seo";
import { pageMeta } from "~/lib/seo";

const PATH = `${KENNIS.path}/begrippen`;
const CRUMBS = crumbsTo("Begrippen", PATH);

export const middleware = [knowledgeMarkdown];

export function meta() {
  return [
    ...pageMeta({
      title: "Weerbegrippen: van Beaufort tot witte kerst | OpenWeer",
      description:
        "Weerwoorden kort uitgelegd: wat is een nowcast, een ijsdag, een hoosbui, het neerslagtekort of een tropische dag? Elk begrip in een of twee zinnen.",
      path: PATH,
    }),
    markdownAlternate(PATH),
  ];
}

export function loader() {
  const terms = TERMS.map((term) => {
    const article = term.article ? findArticle(term.article) : undefined;
    return {
      ...term,
      more: article && {
        name: article.name,
        path: articlePath(article.slug),
      },
    };
  }).sort((a, b) => a.name.localeCompare(b.name, "nl"));
  return { terms, updated: GLOSSARY_UPDATED };
}

export default function Begrippen({ loaderData }: Route.ComponentProps) {
  const { terms, updated } = loaderData;
  return (
    <>
      <SiteHeader active="kennis" />
      <main className="wrap pb-12 lg:pb-[120px]">
        <JsonLd nodes={glossaryNodes(terms, CRUMBS)} />
        <div className="pt-5 lg:pt-10">
          <Breadcrumbs crumbs={CRUMBS} />
        </div>
        <div className="grid gap-4 pb-10 pt-6 lg:grid-cols-[1fr_300px] xl:grid-cols-[1fr_432px] lg:items-end lg:gap-6 lg:pb-20 lg:pt-10">
          <h1 className="display text-[clamp(2.4rem,11vw,56px)] [overflow-wrap:anywhere] lg:text-[min(104px,7.4vw)]">
            Weerbegrippen.
          </h1>
          <div className="grid gap-3 lg:pb-3">
            <p>
              Woorden uit het weerbericht en uit onze artikelen, elk in een of
              twee zinnen.
            </p>
            <p className="label text-muted">
              Laatst bijgewerkt op{" "}
              <time dateTime={updated}>{formatFullDate(updated)}</time>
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
                      Meer over {lowerFirst(term.more.name)}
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

/** "Hittegolf" inside a sentence; "IJzel" and names keep their capitals. */
function lowerFirst(name: string): string {
  if (name.startsWith("IJ")) return `ij${name.slice(2)}`;
  return name.charAt(0).toLowerCase() + name.slice(1);
}
