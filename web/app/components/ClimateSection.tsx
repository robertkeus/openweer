import { useTexts } from "~/i18n/LanguageContext";
import { Link } from "~/i18n/Link";
import { placeTexts } from "~/i18n/texts/place";
import type { CityClimate } from "~/content/city-climate.server";
import { Pair, SectionHead } from "./parts";

/** What is normal in a city, next to the weather of now. */
export function ClimateSection({
  climate,
  placeName,
  index,
}: {
  climate: CityClimate;
  placeName: string;
  index: string;
}) {
  const t = useTexts(placeTexts).climate;
  return (
    <section aria-labelledby="klimaat" className="wrap pt-10 lg:pt-28">
      <SectionHead
        id="klimaat"
        index={index}
        title={t.title(placeName)}
        aside={`KNMI, ${climate.station}`}
      />
      <div className="grid gap-x-6 gap-y-8 pt-5 lg:grid-cols-[546px_1fr] lg:pt-12">
        <div className="grid content-start gap-4">
          <p className="max-w-[500px] lg:text-lg">{climate.text}</p>
          <p className="max-w-[460px] text-sm text-muted">
            {t.basis}{" "}
            <Link to="/kennis/klimaat-nederland" className="link">
              {t.compare}
            </Link>
          </p>
        </div>
        <dl>
          <Pair name={t.mean} value={climate.meanC} />
          <Pair name={t.rain} value={climate.rainMm} />
          <Pair name={t.sun} value={climate.sunHours} />
          <Pair name={t.summerDays} value={climate.summerDays} />
          <Pair name={t.tropicalDays} value={climate.tropicalDays} />
          <Pair name={t.frostDays} value={climate.frostDays} />
          <Pair name={t.wettest} value={climate.wettest} />
          <Pair name={t.driest} value={climate.driest} />
          <Pair name={t.hottest} value={climate.hottest} />
          <Pair name={t.coldest} value={climate.coldest} />
          <Pair name={t.wettestDay} value={climate.wettestDay} />
        </dl>
      </div>
    </section>
  );
}
