import { useTexts } from "~/i18n/LanguageContext";
import { Link } from "~/i18n/Link";
import { placeTexts } from "~/i18n/texts/place";
import type { CityClimate } from "~/content/city-climate.server";
import { Pair, SectionHead } from "./parts";

const OPEN_DATA = {
  be: { name: "opendata.meteo.be", path: "" },
  de: { name: "opendata.dwd.de", path: "" },
  gb: {
    name: "www.metoffice.gov.uk",
    path: "/research/climate/maps-and-data/location-specific-long-term-averages",
  },
} as const;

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
        aside={climate.source}
      />
      <div className="grid gap-x-6 gap-y-8 pt-5 lg:grid-cols-[546px_1fr] lg:pt-12">
        <div className="grid content-start gap-4">
          <p className="max-w-[500px] lg:text-lg">{climate.text}</p>
          <p className="max-w-[460px] text-sm text-muted">
            {climate.basis}{" "}
            {climate.country === "nl" ? (
              <Link to="/kennis/klimaat-nederland" className="link">
                {t.compare}
              </Link>
            ) : (
              <OpenData {...OPEN_DATA[climate.country]} />
            )}
          </p>
        </div>
        <dl>
          {climate.figures.map(({ name, value }) => (
            <Pair key={name} name={name} value={value} />
          ))}
        </dl>
      </div>
    </section>
  );
}

function OpenData({ name, path }: { name: string; path: string }) {
  return (
    <a
      href={`https://${name}${path}`}
      target="_blank"
      rel="noopener noreferrer"
      className="link"
    >
      {name}
    </a>
  );
}
