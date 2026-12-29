import { Link } from "react-router";
import type { Route } from "./+types/kennis";
import { Icon } from "~/components/icons";
import { JsonLd } from "~/components/JsonLd";
import { SiteFooter } from "~/components/SiteFooter";
import { SiteHeader } from "~/components/SiteHeader";
import { ARTICLES } from "~/content/kennis.server";
import { TOPICS } from "~/content/kennis.server/article";
import { TERMS } from "~/content/kennis.server/glossary";
import { articlePath, KENNIS } from "~/lib/kennis-seo";
import { pageMeta, SITE_URL, siteNodes } from "~/lib/seo";

export function meta() {
  return pageMeta({
    title: "Kennis over weer en klimaat in Nederland | OpenWeer",
    description:
      "Uitleg over het weer en het klimaat in Nederland: hittegolven, onweer, ijzel, windkracht, klimaatverandering en de zeespiegel. Kort, met cijfers en bronnen.",
    path: KENNIS.path,
  });
}

export function loader() {
  const topics = TOPICS.map((topic) => ({
    topic,
    articles: ARTICLES.filter((a) => a.topic === topic).map((a) => ({
      name: a.name,
      heading: a.heading,
      path: articlePath(a.slug),
    })),
  }));
  return { topics, termCount: TERMS.length };
}

export default function Kennis({ loaderData }: Route.ComponentProps) {
  const { topics, termCount } = loaderData;
  const articles = topics.flatMap((t) => t.articles);
  return (
    <>
      <SiteHeader active="kennis" />
      <main className="wrap pb-12 lg:pb-[120px]">
        <JsonLd nodes={[...siteNodes(), itemList(articles)]} />
        <div className="grid gap-[18px] pb-9 pt-6 lg:grid-cols-[1fr_300px] xl:grid-cols-[1fr_432px] lg:items-end lg:gap-6 lg:pb-20 lg:pt-[72px]">
          <h1 className="display text-[min(56px,14.4vw)] lg:text-[min(132px,9.2vw)] lg:leading-[0.96]">
            Weer en klimaat uitgelegd.
          </h1>
          <p className="lg:pb-3.5">
            Korte antwoorden op vragen over het weer in Nederland. De cijfers
            komen van het KNMI en andere onderzoekers, met een link naar de
            bron. Wat onzeker is, staat er ook bij.
          </p>
        </div>
        <div className="grid gap-7 lg:gap-14">
          {topics.map((t) => (
            <Topic key={t.topic} name={t.topic} links={t.articles} />
          ))}
          <Topic
            name="Woorden"
            links={[
              {
                name: "Begrippen",
                heading: `${termCount} weerwoorden in een of twee zinnen uitgelegd`,
                path: `${KENNIS.path}/begrippen`,
              },
            ]}
          />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

interface TopicLink {
  name: string;
  heading: string;
  path: string;
}

function Topic({ name, links }: { name: string; links: TopicLink[] }) {
  return (
    <section
      aria-label={name}
      className="lg:grid lg:grid-cols-[90px_minmax(0,1fr)] lg:gap-6"
    >
      <h2 className="label pb-2 lg:border-t lg:border-ink lg:pt-3.5">{name}</h2>
      <ul className="border-t border-ink">
        {links.map((link) => (
          <li key={link.path} className="border-t border-line first:border-0">
            <Link
              to={link.path}
              className="group grid gap-1 py-3.5 lg:min-h-[75px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_20px] xl:grid-cols-[432px_1fr_20px] lg:items-center lg:gap-6"
            >
              <span className="title text-[22px] group-hover:underline lg:text-[28px]">
                {link.name}
              </span>
              <span className="text-sm text-muted lg:text-ink">
                {link.heading}
              </span>
              <Icon
                name="ArrowRight"
                className="hidden size-5 transition-transform duration-150 group-hover:translate-x-1 lg:block"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function itemList(articles: TopicLink[]): object {
  return {
    "@type": "ItemList",
    itemListElement: articles.map((article, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: article.name,
      url: `${SITE_URL}${article.path}`,
    })),
  };
}
