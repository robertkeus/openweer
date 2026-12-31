/** Weather words, explained in one or two sentences. Sorted by the page. */

import type { Term } from "./term";

export const nl = [
  {
    id: "beaufort",
    name: "Beaufort",
    text: "Schaal van 0 tot en met 12 voor hoe hard het gemiddeld waait. Windkracht 5 is 29 tot en met 38 kilometer per uur.",
    article: "windkracht",
  },
  {
    id: "broeikasgas",
    name: "Broeikasgas",
    text: "Gas in de lucht dat warmte vasthoudt, zoals waterdamp, CO2, methaan en lachgas.",
    article: "broeikaseffect",
  },
  {
    id: "code-rood",
    name: "Code rood",
    text: "De zwaarste waarschuwing van het KNMI, ook wel weeralarm: het weer kan de samenleving ontwrichten.",
    article: "code-geel-oranje-rood",
  },
  {
    id: "gevoelstemperatuur",
    article: "gevoelstemperatuur",
    name: "Gevoelstemperatuur",
    text: "Hoe koud het aanvoelt op je huid als je de wind meetelt. Hoe harder het waait, hoe sneller je warmte verliest.",
  },
  {
    id: "hittegolf",
    name: "Hittegolf",
    text: "Minstens vijf dagen op rij van 25 graden of warmer in De Bilt, waarvan minstens drie van 30 graden of warmer.",
    article: "hittegolf",
  },
  {
    id: "hoosbui",
    name: "Hoosbui",
    text: "Een bui waarin het harder regent dan 25 millimeter per uur.",
    article: "regenradar",
  },
  {
    id: "ijsdag",
    name: "IJsdag",
    text: "Een dag waarop het de hele dag vriest: ook het maximum blijft onder nul. De Bilt had er gemiddeld zes per jaar over 1991-2020.",
    article: "klimaat-nederland",
  },
  {
    id: "ijzel",
    name: "IJzel",
    text: "Regen die bevriest zodra die de koude grond raakt en daar een doorzichtige ijslaag vormt.",
    article: "ijzel",
  },
  {
    id: "klimaat",
    name: "Klimaat",
    text: "Het gemiddelde weer op een plek over een lange tijd, meestal dertig jaar, met alles wat daar normaal in voorkomt.",
    article: "klimaat-nederland",
  },
  {
    id: "klimaatscenario",
    name: "Klimaatscenario",
    text: "Een mogelijke toekomst van het klimaat bij een bepaalde uitstoot. Het is een doorrekening en geen voorspelling.",
    article: "klimaatverandering-nederland",
  },
  {
    id: "millimeter-regen",
    name: "Millimeter regen",
    text: "Een maat voor hoeveel er valt: 1 millimeter is 1 liter water per vierkante meter.",
    article: "regenradar",
  },
  {
    id: "nap",
    name: "NAP",
    text: "Normaal Amsterdams Peil: het vaste nulpunt waarmee Nederland hoogtes meet, ook die van de zee.",
    article: "zeespiegelstijging-nederland",
  },
  {
    id: "neerslagtekort",
    name: "Neerslagtekort",
    text: "Het verschil tussen het water dat verdampt en de regen die valt, opgeteld vanaf 1 april. Het KNMI gebruikt het om droogte te volgen.",
  },
  {
    id: "normaal",
    name: "Normaal",
    text: "Het gemiddelde over dertig jaar waarmee je het weer van nu vergelijkt. Nu is dat 1991 tot en met 2020.",
    article: "klimaat-nederland",
  },
  {
    id: "nowcast",
    name: "Nowcast",
    text: "Een verwachting voor de komende paar uur, gemaakt door de laatste radarbeelden vooruit te schuiven.",
    article: "regenradar",
  },
  {
    id: "onweer",
    name: "Onweer",
    text: "Een bui met bliksem en donder. De donder hoor je ongeveer drie seconden later per kilometer afstand.",
    article: "onweer",
  },
  {
    id: "ppm",
    name: "Ppm",
    text: "Deeltjes per miljoen. In 2025 zat er gemiddeld 426,8 ppm CO2 in de lucht.",
    article: "broeikaseffect",
  },
  {
    id: "storm",
    name: "Storm",
    text: "Windkracht 9 of meer, gemiddeld over een uur. Dat is minstens 75 kilometer per uur.",
    article: "windkracht",
  },
  {
    id: "tropische-dag",
    name: "Tropische dag",
    text: "Een dag waarop het 30 graden of warmer wordt.",
    article: "hittegolf",
  },
  {
    id: "vorstdag",
    name: "Vorstdag",
    text: "Een dag waarop de temperatuur ergens in het etmaal onder nul komt. De Bilt had er gemiddeld 53 per jaar over 1991-2020.",
    article: "klimaat-nederland",
  },
  {
    id: "windstoot",
    name: "Windstoot",
    text: "Een korte uitschieter in de wind van minstens 50 kilometer per uur. Vanaf 75 heet het een zware windstoot.",
    article: "windkracht",
  },
  {
    id: "witte-kerst",
    name: "Witte kerst",
    text: "Een gesloten sneeuwdek in De Bilt om 9 uur 's ochtends op beide kerstdagen. Dat was sinds 1901 acht keer zo, voor het laatst in 2010.",
  },
  {
    id: "zomerse-dag",
    name: "Zomerse dag",
    text: "Een dag waarop het 25 graden of warmer wordt. De Bilt had er gemiddeld 28 per jaar over 1991-2020.",
    article: "klimaat-nederland",
  },
] as const satisfies readonly Term[];

/** What a translation gives for each term; a missing one is a type error. */
export type TermTexts = Readonly<
  Record<(typeof nl)[number]["id"], Pick<Term, "name" | "text">>
>;
