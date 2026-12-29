import type { Article } from "./article";

export const hittegolf: Article = {
  slug: "hittegolf",
  topic: "Gevaarlijk weer",
  name: "Hittegolf",
  title: "Wanneer is het een hittegolf? Definitie en alle jaren",
  description:
    "Een hittegolf is minstens vijf dagen van 25 graden of meer in De Bilt, waarvan drie van 30 of meer. Alle hittegolven sinds 1901 en wat je bij hitte doet.",
  heading: "Wanneer is het een hittegolf?",
  answer:
    "In Nederland is het een hittegolf als het in De Bilt minstens vijf dagen achter elkaar 25 graden of warmer is, en op minstens drie van die dagen 30 graden of warmer. Sinds 1901 waren er veertig. De laatste duurde van 18 tot en met 29 juni 2026.",
  sections: [
    {
      heading: "Waarom telt alleen De Bilt?",
      body: [
        "Het KNMI gebruikt één vaste meetplek om jaren eerlijk te kunnen vergelijken. Daardoor kan het in Limburg al een week 30 graden zijn zonder dat er landelijk een hittegolf is. Je hoort dan vaak van een regionale hittegolf.",
        "Een **zomerse dag** is een dag van 25 graden of warmer, een **tropische dag** een dag van 30 graden of warmer. Een hittegolf is dus minstens vijf zomerse dagen op rij met drie tropische dagen erin.",
      ],
    },
    {
      heading: "Welke hittegolven waren er in Nederland?",
      body: [
        "Van de veertig officiële hittegolven sinds 1901 waren er zeventien in 2001 of later. Tussen 1950 en 1975 was er niet één.",
        {
          table: {
            caption:
              "Officiële hittegolven in De Bilt. Bron: KNMI, lijst met hittegolven, stand 28 december 2026.",
            head: ["Periode", "Aantal", "Jaren"],
            rows: [
              [
                "1901-1950",
                "14",
                "1911 (2), 1922, 1923, 1930, 1936, 1941 (2), 1947 (4), 1948, 1950",
              ],
              [
                "1951-2000",
                "9",
                "1975, 1976, 1982, 1983, 1990, 1994, 1995, 1997, 1999",
              ],
              [
                "2001-2026",
                "17",
                "2001, 2003, 2004, 2005, 2006 (2), 2013, 2015, 2018 (2), 2019 (2), 2020, 2022, 2025 (2), 2026",
              ],
            ],
          },
        },
        {
          list: [
            "**Langste:** 29 juli tot en met 15 augustus 1975, 18 dagen.",
            "**Meeste tropische dagen:** 1976, met 10 van de 17 dagen boven de 30 graden.",
            "**Laatste:** 18 tot en met 29 juni 2026, met 36,8 graden in De Bilt op 26 juni.",
          ],
        },
      ],
    },
    {
      heading: "Wat was de hoogste temperatuur ooit in Nederland?",
      body: [
        "40,7 graden, op 25 juli 2019 in Gilze-Rijen. Het oude record van 38,6 graden stond al sinds 1944. In juni 2026 kwam het KNMI-station in Ell tot 39,4 graden. Op 26 juni 2026 gold voor het eerst [code rood](/kennis/code-geel-oranje-rood) voor hitte.",
      ],
    },
    {
      heading: "Wat doe je bij hitte?",
      body: [
        "Het RIVM start bij aanhoudende hitte het Nationaal Hitteplan. Het advies in het kort:",
        {
          list: [
            "Drink genoeg, ook als je geen dorst hebt.",
            "Houd je huis koel met zonwering of een ventilator, en zet ramen open als het buiten is afgekoeld.",
            "Doe zware dingen vóór 12.00 uur of na 18.00 uur.",
            "Let op ouderen, chronisch zieken en mensen die alleen wonen.",
          ],
        },
        "Hoofdpijn, duizeligheid, vermoeidheid en veel dorst zijn signalen dat iemand te warm wordt. Breng diegene naar een koele plek en geef water. Wordt het niet beter, bel dan de huisarts. Bij levensgevaar bel je 112.",
        "Deze pagina is geen medisch advies. Kijk voor je eigen situatie op de site van het RIVM of vraag het je huisarts.",
      ],
    },
    {
      heading: "Komen er meer hittegolven door klimaatverandering?",
      body: [
        "Hitte zoals eind juni 2026 komt in het klimaat van nu ongeveer eens in de twintig jaar voor in juni. Begin vorige eeuw was die volgens het KNMI vrijwel onmogelijk. Meer daarover lees je bij [klimaatverandering in Nederland](/kennis/klimaatverandering-nederland).",
      ],
    },
  ],
  questions: [
    {
      question: "Hoeveel dagen duurt een hittegolf minstens?",
      answer:
        "Vijf dagen. Op al die dagen moet het in De Bilt 25 graden of warmer zijn, en op minstens drie dagen 30 graden of warmer. Die drie hoeven niet achter elkaar te vallen.",
    },
    {
      question: "Kan er in september nog een hittegolf zijn?",
      answer:
        "Er is er sinds 1901 geen begonnen in september. De laatste start was op 26 augustus, in 1930. Warme dagen komen in september nog wel voor, maar een reeks van vijf met drie tropische dagen niet.",
    },
    {
      question: "Wat is hittestress?",
      answer:
        "Hittestress is de belasting van je lichaam door warmte. Die hangt niet alleen af van de temperatuur, maar ook van de luchtvochtigheid, de zon en de wind. Bij vochtige lucht verdampt zweet minder goed en raak je je warmte lastiger kwijt.",
    },
  ],
  sources: [
    {
      label: "KNMI: uitleg over hittegolven",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/hittegolf",
    },
    {
      label: "KNMI: lijst met hittegolven sinds 1901",
      url: "https://www.knmi.nl/nederland-nu/klimatologie/lijsten/hittegolven",
    },
    {
      label: "KNMI: zomer 2026",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/zomer-2026",
    },
    {
      label: "KNMI: hitte van juni 2026 en klimaatverandering",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/hitte-van-vorige-week-was-zonder-klimaatverandering-vrijwel-onmogelijk-geweest",
    },
    {
      label: "KNMI: temperatuur door de grens van 40 graden",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/temperatuur-door-historische-grens-van-40-c",
    },
    {
      label: "RIVM: Nationaal Hitteplan",
      url: "https://www.rivm.nl/hitte/nationaal-hitteplan",
    },
  ],
  related: ["code-geel-oranje-rood", "onweer", "klimaatverandering-nederland"],
  published: "2026-12-29",
  updated: "2026-12-29",
};
