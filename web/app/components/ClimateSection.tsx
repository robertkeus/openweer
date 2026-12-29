import { Link } from "react-router";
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
  return (
    <section aria-labelledby="klimaat" className="wrap pt-10 lg:pt-28">
      <SectionHead
        id="klimaat"
        index={index}
        title={`Het klimaat in ${placeName}`}
        aside={`KNMI, ${climate.station}`}
      />
      <div className="grid gap-x-6 gap-y-8 pt-5 lg:grid-cols-[546px_1fr] lg:pt-12">
        <div className="grid content-start gap-4">
          <p className="max-w-[500px] lg:text-lg">{climate.text}</p>
          <p className="max-w-[460px] text-sm text-muted">
            Gemiddelden over 1991-2020 en uitersten sinds 1991, door OpenWeer
            berekend uit de dagwaarden van het KNMI.{" "}
            <Link to="/kennis/klimaat-nederland" className="link">
              Vergelijk met de rest van Nederland
            </Link>
          </p>
        </div>
        <dl>
          <Pair
            name="Gemiddeld per jaar"
            value={`${climate.meanC.toFixed(1).replace(".", ",")} °C`}
          />
          <Pair name="Regen per jaar" value={`${climate.rainMm} mm`} />
          <Pair name="Zon per jaar" value={`${climate.sunHours} uur`} />
          <Pair
            name="Dagen van 25 °C of meer"
            value={`${climate.summerDays}`}
          />
          <Pair
            name="Dagen van 30 °C of meer"
            value={`${climate.tropicalDays}`}
          />
          <Pair name="Dagen met vorst" value={`${climate.frostDays}`} />
          <Pair name="Natste maand" value={climate.wettest} />
          <Pair name="Droogste maand" value={climate.driest} />
          <Pair name="Warmste dag" value={climate.hottest} />
          <Pair name="Koudste dag" value={climate.coldest} />
          <Pair name="Natste dag" value={climate.wettestDay} />
        </dl>
      </div>
    </section>
  );
}
