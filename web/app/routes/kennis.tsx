import type { Route } from "./+types/kennis";
import { Icon } from "~/components/icons";
import { JsonLd } from "~/components/JsonLd";
import { SiteFooter } from "~/components/SiteFooter";
import { SiteHeader } from "~/components/SiteHeader";
import { articlesIn } from "~/content/kennis.server";
import { TOPICS } from "~/content/kennis.server/article";
import { termsIn } from "~/content/kennis.server/glossary";
import type { Lang } from "~/i18n/languages";
import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { Link } from "~/i18n/Link";
import { langOf } from "~/i18n/paths";
import { pageUrl } from "~/i18n/site";
import { knowledgeTexts } from "~/i18n/texts/knowledge";
import { articlePath, GLOSSARY_PATH, KENNIS_PATH } from "~/lib/kennis-seo";
import { pageMeta, siteNodes } from "~/lib/seo";

export function meta({ location }: Route.MetaArgs) {
  const lang = langOf(location.pathname);
  const { title, description } = knowledgeTexts[lang];
  return pageMeta({ title, description, path: KENNIS_PATH, lang });
}

export function loader({ request }: Route.LoaderArgs) {
  const lang = langOf(new URL(request.url).pathname);
  const articles = articlesIn(lang);
  const topics = TOPICS.map((topic) => ({
    topic,
    articles: articles
      .filter((a) => a.topic === topic)
      .map((a) => ({
        name: a.name,
        heading: a.heading,
        path: articlePath(a.slug),
      })),
  }));
  return { topics, termCount: termsIn(lang).length };
}

export default function Kennis({ loaderData }: Route.ComponentProps) {
  const { topics, termCount } = loaderData;
  const lang = useLanguage();
  const t = useTexts(knowledgeTexts);
  const articles = topics.flatMap((topic) => topic.articles);
  return (
    <>
      <SiteHeader active="kennis" />
      <main className="wrap pb-12 lg:pb-[120px]">
        <JsonLd nodes={[...siteNodes(lang), itemList(articles, lang)]} />
        <div className="grid gap-[18px] pb-9 pt-6 lg:grid-cols-[1fr_300px] xl:grid-cols-[1fr_432px] lg:items-end lg:gap-6 lg:pb-20 lg:pt-[72px]">
          <h1 className="display text-[min(56px,14.4vw)] lg:text-[min(132px,9.2vw)] lg:leading-[0.96]">
            {t.heading}
          </h1>
          <p className="lg:pb-3.5">{t.intro}</p>
        </div>
        <div className="grid gap-7 lg:gap-14">
          {topics.map(({ topic, articles: links }) => (
            <Topic key={topic} name={t.topic[topic]} links={links} />
          ))}
          <Topic
            name={t.words}
            links={[
              {
                name: t.glossary.name,
                heading: t.glossary.count(termCount),
                path: GLOSSARY_PATH,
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

function itemList(articles: TopicLink[], lang: Lang): object {
  return {
    "@type": "ItemList",
    itemListElement: articles.map((article, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: article.name,
      url: pageUrl(lang, article.path),
    })),
  };
}
