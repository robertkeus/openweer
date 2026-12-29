/**
 * What is normal weather in each city we have a page for.
 *
 * Averages are over 1991-2020 and records over 1991 up to 28 December 2026,
 * both worked out from KNMI's daily values of the station named here:
 * https://www.knmi.nl/nederland-nu/klimatologie/daggegevens
 */

export interface CityClimate {
  station: string;
  /** What sets this place apart, in the reader's words. */
  text: string;
  meanC: number;
  rainMm: number;
  sunHours: number;
  summerDays: number;
  tropicalDays: number;
  frostDays: number;
  wettest: string;
  driest: string;
  hottest: string;
  coldest: string;
  wettestDay: string;
}

const CLIMATE: Readonly<Record<string, CityClimate>> = {
  amsterdam: {
    station: "Schiphol",
    text: "Amsterdam ligt dicht bij zee en bij het IJsselmeer. Al dat water dempt de uitersten: warme dagen zijn er minder vaak dan in Brabant, en vorst minder vaak dan in Twente. Augustus is de natste maand, want dan is het zeewater warm en ontstaan er sneller buien langs de kust.",
    meanC: 10.6,
    rainMm: 850,
    sunHours: 1780,
    summerDays: 22,
    tropicalDays: 4,
    frostDays: 43,
    wettest: "augustus, 99 mm",
    driest: "april, 40 mm",
    hottest: "36,4 °C op 26 juli 2019",
    coldest: "−18,8 °C op 4 februari 2012",
    wettestDay: "67,2 mm op 8 september 2017",
  },
  rotterdam: {
    station: "Rotterdam Airport",
    text: "Rotterdam is van de twaalf steden op OpenWeer de natste: gemiddeld 882 millimeter per jaar. Vooral in de nazomer trekken buien vanaf de Noordzee het land in. In de haven zelf waait het bovendien harder dan in de wijken verder landinwaarts.",
    meanC: 10.7,
    rainMm: 882,
    sunHours: 1752,
    summerDays: 24,
    tropicalDays: 4,
    frostDays: 47,
    wettest: "augustus, 92 mm",
    driest: "april, 42 mm",
    hottest: "37,2 °C op 25 juli 2019",
    coldest: "−16,5 °C op 4 februari 2012",
    wettestDay: "75,3 mm op 14 juli 2011",
  },
  "den-haag": {
    station: "Hoek van Holland",
    text: "Den Haag ligt aan zee, en dat scheelt. Het vriest er weinig, de zon schijnt er vaak en op warme middagen brengt zeewind verkoeling. Een paar kilometer landinwaarts, in Zoetermeer, kan het dan merkbaar warmer zijn. Het meetpunt staat in Hoek van Holland, ook aan de kust.",
    meanC: 11.0,
    rainMm: 872,
    sunHours: 1886,
    summerDays: 17,
    tropicalDays: 4,
    frostDays: 29,
    wettest: "augustus, 101 mm",
    driest: "april, 38 mm",
    hottest: "38,9 °C op 25 juli 2019",
    coldest: "−13,0 °C op 2 januari 1997",
    wettestDay: "107,7 mm op 19 september 2001",
  },
  utrecht: {
    station: "De Bilt",
    text: "Utrecht ligt naast De Bilt, waar het KNMI staat en waar de officiële cijfers van Nederland vandaan komen. Als het journaal zegt dat het een hittegolf is, gaat dat over dit meetpunt. Het weer is er dan ook gemiddeld voor het hele land.",
    meanC: 10.5,
    rainMm: 855,
    sunHours: 1715,
    summerDays: 28,
    tropicalDays: 5,
    frostDays: 53,
    wettest: "juli, 85 mm",
    driest: "april, 42 mm",
    hottest: "37,5 °C op 25 juli 2019",
    coldest: "−18,9 °C op 4 februari 2012",
    wettestDay: "63,9 mm op 13 oktober 2013",
  },
  eindhoven: {
    station: "Eindhoven Airport",
    text: "Eindhoven heeft van deze twaalf steden de meeste zomerse dagen en de minste regen. De zandgrond rond de stad warmt overdag snel op, maar koelt 's nachts ook snel af. Daardoor vriest het er vaker dan in het westen, terwijl de zomers warmer zijn.",
    meanC: 10.7,
    rainMm: 749,
    sunHours: 1732,
    summerDays: 37,
    tropicalDays: 8,
    frostDays: 58,
    wettest: "juli, 76 mm",
    driest: "april, 41 mm",
    hottest: "40,4 °C op 25 juli 2019",
    coldest: "−19,7 °C op 4 februari 2012",
    wettestDay: "48,3 mm op 5 juni 2022",
  },
  groningen: {
    station: "Eelde",
    text: "Groningen is van deze twaalf steden gemiddeld de koelste. Koude lucht uit het noorden en oosten komt er in de winter het eerst binnen, en als er ijzel of sneeuw aankomt, is het noorden vaak aan de beurt als de rest al dooit.",
    meanC: 9.8,
    rainMm: 805,
    sunHours: 1683,
    summerDays: 24,
    tropicalDays: 5,
    frostDays: 63,
    wettest: "juli, 85 mm",
    driest: "april, 41 mm",
    hottest: "36,9 °C op 25 juli 2019",
    coldest: "−19,6 °C op 2 januari 1997",
    wettestDay: "51,3 mm op 20 augustus 2005",
  },
  maastricht: {
    station: "Maastricht Airport",
    text: "Maastricht ligt ver van zee, in het zuidelijkste puntje van het land. De zomers zijn er warm en het regent er minder dan in het westen. Als het regent, kan het in het heuvelland wel hard gaan: water stroomt van de hellingen naar de dalen en verzamelt zich daar.",
    meanC: 10.7,
    rainMm: 757,
    sunHours: 1696,
    summerDays: 36,
    tropicalDays: 8,
    frostDays: 51,
    wettest: "augustus, 83 mm",
    driest: "april, 41 mm",
    hottest: "39,6 °C op 25 juli 2019",
    coldest: "−18,5 °C op 2 januari 1997",
    wettestDay: "87,2 mm op 29 juni 2021",
  },
  arnhem: {
    station: "Deelen",
    text: "Arnhem ligt aan de rand van de Veluwe. Lucht die tegen de heuvels omhooggaat, laat er extra regen vallen. In december valt er zelfs meer dan in de zomermaanden. Het meetpunt Deelen ligt hoger dan de stad, dus beneden aan de Rijn is het meestal iets warmer.",
    meanC: 10.1,
    rainMm: 868,
    sunHours: 1644,
    summerDays: 32,
    tropicalDays: 6,
    frostDays: 65,
    wettest: "december, 91 mm",
    driest: "april, 44 mm",
    hottest: "39,2 °C op 25 juli 2019",
    coldest: "−20,2 °C op 4 februari 2012",
    wettestDay: "131,6 mm op 28 juli 2014",
  },
  tilburg: {
    station: "Gilze-Rijen",
    text: "Vlak bij Tilburg ligt Gilze-Rijen, waar op 25 juli 2019 de hoogste temperatuur ooit in Nederland is gemeten: 40,7 graden. Ook in een gewone zomer is het er warm, met gemiddeld 35 dagen van 25 graden of meer.",
    meanC: 10.6,
    rainMm: 799,
    sunHours: 1731,
    summerDays: 35,
    tropicalDays: 7,
    frostDays: 58,
    wettest: "december, 82 mm",
    driest: "april, 43 mm",
    hottest: "40,7 °C op 25 juli 2019",
    coldest: "−18,1 °C op 7 januari 2009",
    wettestDay: "58,6 mm op 30 mei 2016",
  },
  leeuwarden: {
    station: "Leeuwarden",
    text: "In Leeuwarden wordt het zelden heet: gemiddeld twee tropische dagen per jaar. De Waddenzee is dichtbij en het land is open, dus de wind heeft vrij spel. De warmste dag sinds 1991 was pas in de hittegolf van juni 2026.",
    meanC: 9.9,
    rainMm: 829,
    sunHours: 1789,
    summerDays: 15,
    tropicalDays: 2,
    frostDays: 51,
    wettest: "augustus, 94 mm",
    driest: "april, 39 mm",
    hottest: "35,2 °C op 26 juni 2026",
    coldest: "−16,8 °C op 2 januari 1997",
    wettestDay: "69,7 mm op 29 juni 1997",
  },
  middelburg: {
    station: "Vlissingen",
    text: "Middelburg heeft de zachtste winters van deze twaalf steden: het vriest er op maar twintig dagen per jaar. Walcheren is bijna helemaal omringd door water, en dat houdt lang warmte vast. Met bijna 1900 uur zon per jaar is het er ook zonniger dan in de meeste andere steden.",
    meanC: 11.2,
    rainMm: 759,
    sunHours: 1887,
    summerDays: 17,
    tropicalDays: 2,
    frostDays: 20,
    wettest: "augustus, 82 mm",
    driest: "april, 35 mm",
    hottest: "37,3 °C op 25 juli 2019",
    coldest: "−12,1 °C op 2 januari 1997",
    wettestDay: "80,9 mm op 4 juli 2005",
  },
  enschede: {
    station: "Twente",
    text: "Enschede heeft de meeste vorstdagen van deze twaalf steden: 67 per jaar. Ver van zee is het verschil tussen zomer en winter groter. In augustus 2010 viel er in Twente op één dag meer dan 100 millimeter regen, meer dan normaal in een hele maand.",
    meanC: 10.1,
    rainMm: 784,
    sunHours: 1685,
    summerDays: 32,
    tropicalDays: 7,
    frostDays: 67,
    wettest: "augustus, 79 mm",
    driest: "april, 44 mm",
    hottest: "40,2 °C op 25 juli 2019",
    coldest: "−21,0 °C op 9 februari 1996",
    wettestDay: "106,4 mm op 26 augustus 2010",
  },
};

export function climateOf(slug: string): CityClimate | null {
  return CLIMATE[slug] ?? null;
}
