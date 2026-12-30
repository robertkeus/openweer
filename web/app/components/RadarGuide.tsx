import { Link } from "react-router";
import { STORES } from "~/lib/app-link";
import { SectionHead } from "./parts";

const link = "link flex min-h-11 w-fit items-center text-sm font-medium";

export function RadarGuide({ index }: { index: string }) {
  return (
    <section
      id="radaruitleg"
      aria-labelledby="radaruitleg-kop"
      className="wrap pt-10 lg:pt-28"
    >
      <SectionHead
        id="radaruitleg-kop"
        index={index}
        title="Regenradar"
        aside="KNMI"
      />
      <div className="grid gap-6 pt-6 lg:grid-cols-[432px_1fr] lg:gap-x-[138px] lg:pt-12">
        <div>
          <h3 className="display text-[40px] lg:text-[56px]">
            Regenradar zonder reclame.
          </h3>
          <div className="pt-3.5 lg:pt-6">
            {STORES.map(({ os, href }) => (
              <a key={os} href={href} className={link}>
                OpenWeer voor {os === "ios" ? "iPhone" : "Android"}
              </a>
            ))}
          </div>
        </div>
        <div className="grid max-w-[600px] content-start gap-4">
          <p className="lg:text-lg">
            OpenWeer laat je gratis de regenradar van het KNMI bekijken, zonder
            account of app. Kies je plaats en je ziet per vijf minuten hoe hard
            het er de komende twee uur kan regenen.
          </p>
          <h3 className="title text-xl">Hoe lees je de grafiek?</h3>
          <p>
            Links van ‘Nu’ zie je wat de radar heeft gemeten. Rechts staat de
            verwachting. Hoe verder je vooruitkijkt, hoe onzekerder die wordt.
          </p>
          <p>
            De hoogte van een balk geeft aan hoe hard het regent, in millimeters
            per uur. Regent het vijf minuten lang met 6 mm/u, dan valt er in die
            tijd 0,5 mm.
          </p>
          <div>
            <Link to="/kennis/regenradar" className={link}>
              Hoe betrouwbaar is de regenradar?
            </Link>
            <Link to="/privacy" className={link}>
              Wat doet OpenWeer met je locatie?
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
