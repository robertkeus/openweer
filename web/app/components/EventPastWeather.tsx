import type { WeatherEvent } from "~/lib/api";
import { historyQuestion } from "~/lib/event-seo";
import { formatMm } from "~/lib/format";
import { SectionHead } from "./parts";
import { DataTable } from "./RichText";

/** What KNMI measured on the event's days in earlier years. */
export function EventPastWeather({
  event,
  index,
}: {
  event: WeatherEvent;
  index: string;
}) {
  const past = historyQuestion(event);
  if (!past || !event.history) return null;
  const { station, years } = event.history;
  const oneDay = event.start_date === event.end_date;
  return (
    <section aria-labelledby="eerder" className="wrap pt-10 lg:pt-28">
      <SectionHead
        id="eerder"
        index={index}
        title="Het weer in eerdere jaren"
        aside="KNMI"
      />
      <div className="grid gap-x-6 gap-y-8 pt-5 lg:grid-cols-[546px_1fr] lg:pt-12">
        <div>
          <h3 className="title max-w-[500px] text-xl lg:text-[28px]">
            {past.question}
          </h3>
          <p className="max-w-[460px] pt-3 text-muted lg:pt-5">{past.answer}</p>
        </div>
        <DataTable
          caption={`Gemeten door het KNMI in ${station}. ${oneDay ? "Per jaar het maximum en de regen van die dag." : "Per jaar de hoogste temperatuur en alle regen van deze dagen samen."}`}
          head={["Jaar", "Hoogste temperatuur", "Regen"]}
          rows={years.map((y) => [
            String(y.year),
            `${y.max_c.toFixed(1).replace(".", ",")} °C`,
            `${formatMm(y.rain_mm)} mm`,
          ])}
          rainColumn={2}
        />
      </div>
    </section>
  );
}
