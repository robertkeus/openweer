import type { Article } from "./article";

export const zeespiegelstijgingNederland: Article = {
  slug: "zeespiegelstijging-nederland",
  topic: "Klimaat",
  name: "Zeespiegelstijging",
  title: "Zeespiegelstijging in Nederland: cijfers tot 2100",
  description:
    "De zee staat aan de Nederlandse kust 29 centimeter hoger dan in 1890 en stijgt steeds sneller. De metingen, de verwachting voor 2050 en 2100 en wat onzeker is.",
  heading: "Hoeveel stijgt de zeespiegel in Nederland?",
  answer:
    "Aan de Nederlandse kust staat de zee nu 29 centimeter hoger dan in 1890. De stijging gaat sneller dan vroeger: tot 1980 was het ongeveer 1,9 millimeter per jaar, in de laatste tien jaar ongeveer 3,2. Het KNMI verwacht rond 2100 een stijging van 26 tot 124 centimeter, afhankelijk van de uitstoot.",
  sections: [
    {
      heading: "Wat laten de metingen zien?",
      body: [
        "Nederland meet de zeestand al sinds de negentiende eeuw, op vaste plekken langs de kust. Uit die reeks komt dit beeld:",
        {
          table: {
            caption:
              "Snelheid van de stijging langs de Nederlandse kust. Bron: Compendium voor de Leefomgeving, 1890-2025.",
            head: ["Periode", "Stijging per jaar"],
            rows: [
              ["Tot 1980", "ongeveer 1,9 mm"],
              ["Vanaf 1995", "ongeveer 2,9 mm"],
              ["Laatste tien jaar", "ongeveer 3,2 mm"],
            ],
          },
        },
        "Deltares komt in de Zeespiegelmonitor van 2026 op 3,2 millimeter per jaar sinds 1993, met een marge van 0,3 millimeter. Wereldwijd was de stijging over 1993-2025 gemiddeld 3,4 millimeter per jaar.",
        "Per jaar schommelt de zeestand flink, vooral door de wind. In 2024 stond de zee gemiddeld 16,1 centimeter boven NAP, het hoogste tot nu toe. In 2025 was dat 11,2 centimeter. Dat betekent niet dat de stijging is gestopt.",
      ],
    },
    {
      heading: "Hoe hoog staat de zee in 2050 en 2100?",
      body: [
        "Het KNMI rekent met een scenario met lage en een met hoge uitstoot van broeikasgas. Voor 2050 maakt dat weinig verschil, voor 2100 veel.",
        {
          table: {
            caption:
              "Verwachte stijging langs de Nederlandse kust ten opzichte van 1991-2020. Bron: KNMI'23, tabel 1.",
            head: ["Rond", "Lage uitstoot", "Hoge uitstoot"],
            rows: [
              ["2050", "24 cm (16 tot 34)", "27 cm (19 tot 38)"],
              ["2100", "44 cm (26 tot 73)", "82 cm (59 tot 124)"],
            ],
          },
        },
      ],
    },
    {
      heading: "Waardoor stijgt de zeespiegel?",
      body: [
        {
          list: [
            "**Warm water zet uit.** Een warmere oceaan neemt meer ruimte in.",
            "**Gletsjers en ijskappen smelten.** Het smeltwater van land komt in zee terecht. IJs dat al in zee drijft, telt bijna niet mee.",
            "**De bodem daalt.** Langs onze kust zakt het land een beetje. Ten opzichte van dat land komt de zee dan extra omhoog.",
          ],
        },
        "De eerste twee komen door de opwarming van de aarde. Hoe die werkt, lees je bij [het broeikaseffect](/kennis/broeikaseffect).",
      ],
    },
    {
      heading: "Wat is er onzeker?",
      body: [
        "De grootste onzekerheid is het ijs op Antarctica en Groenland. Als dat sneller afbreekt dan nu wordt verwacht, kan de zee bij hoge uitstoot in 2100 tot 2,5 meter hoger staan. Het KNMI noemt dat mogelijk, maar kan er geen kans aan geven.",
        "Zeker is wel dat de stijging na 2100 doorgaat, ook bij lage uitstoot. Oceanen en ijskappen reageren traag.",
      ],
    },
  ],
  questions: [
    {
      question: "Komt Nederland onder water te staan?",
      answer:
        "Een groot deel van Nederland ligt nu al onder zeeniveau en blijft droog door dijken, duinen en pompen. Een hogere zee maakt dat moeilijker en duurder. Deze cijfers gaan over de zeestand, niet over de kans op een overstroming.",
    },
    {
      question: "Hoe snel stijgt de zee nu?",
      answer:
        "Langs de Nederlandse kust ongeveer 3,2 millimeter per jaar. Wereldwijd was het gemiddelde over 1993 tot en met 2025 3,4 millimeter per jaar.",
    },
  ],
  sources: [
    {
      label: "Compendium voor de Leefomgeving: zeespiegelstijging 1890-2025",
      url: "https://www.clo.nl/indicatoren/nl022912-zeespiegelstijging-langs-de-nederlandse-kust-en-mondiaal-1890-2025",
    },
    {
      label: "Deltares: Zeespiegelmonitor 2026",
      url: "https://www.deltares.nl/nieuws/nieuwe-zeespiegelmonitor-bevestigt-versnelling-zeespiegelstijging",
    },
    {
      label: "KNMI'23-klimaatscenario's, rapport voor gebruikers (pdf)",
      url: "https://cdn.knmi.nl/system/about_blocks/files/000/000/001/original/KNMI23_klimaatscenarios_gebruikersrapport_23-03.pdf",
    },
  ],
  related: ["klimaatverandering-nederland", "broeikaseffect", "windkracht"],
  published: "2026-12-29",
  updated: "2026-12-29",
};
