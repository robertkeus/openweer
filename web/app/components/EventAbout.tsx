import { markLang } from "~/i18n/languages";
import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { Link } from "~/i18n/Link";
import { eventsTexts } from "~/i18n/texts/events";
import type { WeatherEvent } from "~/lib/api";
import { articlesFor, textOf } from "~/lib/event-seo";
import { formatFullDate } from "~/lib/format";
import { type Location, LOCATIONS, localName } from "~/lib/locations";
import { SectionHead } from "./parts";

/** What the event is, where its date comes from, and the questions about it. */
export function EventAbout({
  event,
  index,
}: {
  event: WeatherEvent;
  index: string;
}) {
  const lang = useLanguage();
  const t = useTexts(eventsTexts).about;
  const text = textOf(event, lang);
  const mark = markLang(lang, text.lang);
  const [lead, ...paragraphs] = text.description?.split("\n\n") ?? [];
  const nearestCity = findNearestCity(event);
  return (
    <section aria-labelledby="over" className="wrap pt-10 lg:pt-28">
      <SectionHead
        id="over"
        index={index}
        title={t.title}
        aside={
          event.checked_at
            ? t.checked(formatFullDate(event.checked_at, lang))
            : "Wikidata (CC0)"
        }
      />
      <div className="grid gap-x-6 gap-y-8 pt-5 lg:grid-cols-[546px_1fr] lg:pt-12">
        <div>
          {lead ? (
            <p {...mark} className="title max-w-[500px] text-xl lg:text-[28px]">
              {lead}
            </p>
          ) : null}
          {paragraphs.map((p) => (
            <p key={p} {...mark} className="max-w-[460px] pt-5 text-muted">
              {p}
            </p>
          ))}
          <ul className="pt-5">
            {event.website ? (
              <OutsideLink href={event.website} label={t.website(event.name)} />
            ) : null}
            {event.source_url && event.source_url !== event.website ? (
              <OutsideLink href={event.source_url} label={t.dateSource} />
            ) : null}
            {articlesFor(event, lang).map((article) => (
              <li key={article.path}>
                <Link
                  to={article.path}
                  className="link inline-flex min-h-11 items-center"
                >
                  {article.label}
                </Link>
              </li>
            ))}
            {nearestCity ? (
              <li>
                <Link
                  to={`/locatie/${nearestCity.slug}`}
                  className="link inline-flex min-h-11 items-center"
                >
                  {t.weatherIn(localName(nearestCity.name, lang))}
                </Link>
              </li>
            ) : null}
            <li>
              <Link
                to="/evenementen"
                className="link inline-flex min-h-11 items-center"
              >
                {t.all}
              </Link>
            </li>
          </ul>
        </div>
        {text.faq.length > 0 ? (
          <dl {...mark} className="border-t border-ink">
            {text.faq.map((item) => (
              <div
                key={item.question}
                className="border-t border-line pb-7 pt-5 first:border-0"
              >
                <dt className="title text-xl">{item.question}</dt>
                <dd className="max-w-[600px] pt-2 text-muted">{item.answer}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </section>
  );
}

function OutsideLink({ href, label }: { href: string; label: string }) {
  return (
    <li>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="link inline-flex min-h-11 items-center"
      >
        {label}
      </a>
    </li>
  );
}

/** In the event's own country; British cities have no page yet. */
function findNearestCity({ country, lat, lon }: WeatherEvent): Location | null {
  if (country === "gb") return null;
  let best = null;
  let bestD = Infinity;
  for (const city of LOCATIONS[country]) {
    const d = (city.lat - lat) ** 2 + (city.lon - lon) ** 2;
    if (d < bestD) {
      bestD = d;
      best = city;
    }
  }
  return best;
}
