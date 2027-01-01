import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { eventsTexts } from "~/i18n/texts/events";
import type { WeatherEvent } from "~/lib/api";
import { historyQuestion } from "~/lib/event-seo";
import { formatFixed, formatMm } from "~/lib/format";
import { localName } from "~/lib/locations";
import { SectionHead } from "./parts";
import { DataTable } from "./RichText";

/** What was measured on the event's days in earlier years. */
export function EventPastWeather({
  event,
  index,
}: {
  event: WeatherEvent;
  index: string;
}) {
  const lang = useLanguage();
  const t = useTexts(eventsTexts).past;
  const past = historyQuestion(event, lang);
  if (!past || !event.history) return null;
  const { source, years } = event.history;
  const station = localName(event.history.station, lang);
  const oneDay = event.start_date === event.end_date;
  return (
    <section aria-labelledby="eerder" className="wrap pt-10 lg:pt-28">
      <SectionHead
        id="eerder"
        index={index}
        title={t.title}
        aside={t.source[source]}
      />
      <div className="grid gap-x-6 gap-y-8 pt-5 lg:grid-cols-[546px_1fr] lg:pt-12">
        <div>
          <h3 className="title max-w-[500px] text-xl lg:text-[28px]">
            {past.question}
          </h3>
          <p className="max-w-[460px] pt-3 text-muted lg:pt-5">{past.answer}</p>
        </div>
        <DataTable
          caption={t.caption(source, station, oneDay)}
          head={t.head}
          rows={years.map((y) => [
            String(y.year),
            `${formatFixed(y.max_c, lang)} °C`,
            `${formatMm(y.rain_mm, lang)} mm`,
          ])}
          rainColumn={2}
        />
      </div>
    </section>
  );
}
