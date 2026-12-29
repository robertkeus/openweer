import type { Article } from "./article";

export const klimaatveranderingNederland: Article = {
  slug: "klimaatverandering-nederland",
  topic: "Klimaat",
  name: "Klimaatverandering in Nederland",
  title: "Klimaatverandering in Nederland: wat merk je ervan?",
  description:
    "Nederland wordt warmer, met drogere zomers en nattere winters. De metingen tot en met 2026 en de verwachtingen van het KNMI voor 2050 en 2100, met bronnen.",
  heading: "Wat merk je van klimaatverandering in Nederland?",
  answer:
    "Nederland wordt warmer, de zeespiegel stijgt en hitte komt vaker voor. De tien warmste jaren sinds 1901 vallen allemaal in 2006 of later. Volgens de klimaatscenario's van het KNMI worden de zomers droger en de winters natter. Hoe sterk, hangt vooral af van hoeveel broeikasgas de wereld nog uitstoot.",
  sections: [
    {
      heading: "Hoeveel warmer is het geworden?",
      body: [
        "Dit zijn de warmste jaren in De Bilt sinds het begin van de metingen in 1901:",
        {
          table: {
            caption:
              "De tien warmste jaren in De Bilt, 1901-2026. Bron: KNMI, lijst met jaarextremen. Het cijfer van 2026 is voorlopig.",
            head: ["Jaar", "Gemiddelde temperatuur"],
            rows: [
              ["2024", "11,8 °C"],
              ["2023", "11,8 °C"],
              ["2026", "11,8 °C (voorlopig)"],
              ["2014", "11,7 °C"],
              ["2020", "11,7 °C"],
              ["2022", "11,6 °C"],
              ["2025", "11,4 °C"],
              ["2018", "11,4 °C"],
              ["2006", "11,2 °C"],
              ["2007", "11,2 °C"],
            ],
          },
        },
        "Ter vergelijking: het gemiddelde over 1991-2020 was 10,5 graden. In een nieuwsbericht van 28 december 2026 noemt het KNMI voor 2026 een voorlopig gemiddelde van 11,7 graden. De lijst en het bericht verschillen dus een tiende.",
      ],
    },
    {
      heading: "Komt extreme hitte door klimaatverandering?",
      body: [
        "Per hittegolf kun je uitrekenen hoeveel klimaatverandering de kans heeft vergroot. Het KNMI deed dat voor de hitte van 24 tot en met 26 juni 2026. Zo'n driedaagse komt in juni in het klimaat van nu ongeveer eens in de twintig jaar voor. Begin vorige eeuw was die vrijwel onmogelijk.",
        "Dat betekent niet dat elke warme dag door klimaatverandering komt. Het weer blijft van dag tot dag wisselen. Wel begint die wisseling nu vanaf een hoger gemiddelde. Lees ook [wanneer iets een hittegolf is](/kennis/hittegolf).",
      ],
    },
    {
      heading: "Wat verwacht het KNMI voor 2050 en 2100?",
      body: [
        "Het KNMI rekent met scenario's: mogelijke toekomsten, geen voorspellingen. In het lage scenario daalt de uitstoot wereldwijd snel. In het hoge scenario blijft die stijgen. De getallen zijn veranderingen ten opzichte van 1991-2020.",
        {
          table: {
            caption:
              "Klimaatscenario's voor Nederland. Bron: KNMI'23, tabel 1. De bereiken zijn de uitersten van de natte en droge variant.",
            head: ["Verandering", "Lage uitstoot", "Hoge uitstoot"],
            rows: [
              ["Temperatuur rond 2050", "+0,9 °C", "+1,5 tot 1,6 °C"],
              ["Temperatuur rond 2100", "+0,9 °C", "+4,1 tot 4,4 °C"],
              ["Regen in de zomer rond 2100", "−2 tot −8%", "−12 tot −29%"],
              ["Regen in de winter rond 2100", "+4 tot +5%", "+14 tot +24%"],
              ["Zeespiegel rond 2100", "+26 tot 73 cm", "+59 tot 124 cm"],
            ],
          },
        },
        "Het KNMI geeft geen kans per scenario. Wel is het hoge scenario minder waarschijnlijk geworden. Ze zijn bedoeld als grenzen waarbinnen Nederland zich kan voorbereiden. Lees meer over [de stijging van de zeespiegel](/kennis/zeespiegelstijging-nederland).",
      ],
    },
    {
      heading: "Komt het door de mens?",
      body: [
        "Ja, volgens het KNMI is de mens de belangrijkste oorzaak van de opwarming. Door kolen, olie en gas te verbranden komt er meer CO2 in de lucht, en die houdt warmte vast. Hoe dat werkt, lees je bij [het broeikaseffect](/kennis/broeikaseffect).",
        "Nederland stootte in 2025 volgens het CBS en het RIVM 36 procent minder broeikasgas uit dan in 1990. Dat was wel 0,8 procent meer dan in 2024. Het wettelijke doel is 55 procent minder in 2030.",
      ],
    },
    {
      heading: "Wat weten we niet zeker?",
      body: [
        {
          list: [
            "**Hoeveel de wereld gaat uitstoten.** Dat is een keuze van mensen, geen natuurverschijnsel. Daarom zijn er meerdere scenario's.",
            "**Hoe snel de ijskappen smelten.** Dat maakt vooral voor de zeespiegel na 2050 veel uit.",
            "**Hoeveel natter of droger het precies wordt.** Voor regen lopen de rekenmodellen verder uiteen dan voor temperatuur. Daarom heeft elk scenario een natte en een droge variant.",
          ],
        },
      ],
    },
  ],
  questions: [
    {
      question: "Wat was het warmste jaar in Nederland?",
      answer:
        "2023 en 2024 waren de warmste jaren sinds 1901, allebei met gemiddeld 11,8 graden in De Bilt. 2026 zit daar met een voorlopig cijfer van 11,7 of 11,8 graden vlak bij.",
    },
    {
      question: "Wordt het in Nederland vaker 40 graden?",
      answer:
        "Het werd voor het eerst 40 graden op 25 juli 2019, met 40,7 graden in Gilze-Rijen als record. In het scenario met hoge uitstoot verwacht het KNMI dat 40 graden aan het eind van deze eeuw bijna elk jaar voorkomt. Bij lage uitstoot blijft het zeldzamer.",
    },
    {
      question: "Kan het nog koud worden als het klimaat opwarmt?",
      answer:
        "Ja. Een winter met sneeuw en strenge vorst blijft mogelijk, want het weer wisselt van jaar tot jaar. De kans erop wordt wel kleiner.",
    },
  ],
  sources: [
    {
      label: "KNMI: het klimaatstreepje voor 2026",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/het-klimaatstreepje-kleurt-opnieuw-rood-voor-2026",
    },
    {
      label: "KNMI: lijst met jaarextremen",
      url: "https://www.knmi.nl/nederland-nu/klimatologie/lijsten/jaarextremen/jaar",
    },
    {
      label: "KNMI: hitte van juni 2026 en klimaatverandering",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/hitte-van-vorige-week-was-zonder-klimaatverandering-vrijwel-onmogelijk-geweest",
    },
    {
      label: "KNMI: vragen over de KNMI'23-klimaatscenario's",
      url: "https://www.knmi.nl/kennis-en-datacentrum/achtergrond/knmi-23-klimaatscenario-s",
    },
    {
      label: "KNMI'23-klimaatscenario's, rapport voor gebruikers (pdf)",
      url: "https://cdn.knmi.nl/system/about_blocks/files/000/000/001/original/KNMI23_klimaatscenarios_gebruikersrapport_23-03.pdf",
    },
    {
      label: "CBS: uitstoot van broeikasgassen in 2025",
      url: "https://www.cbs.nl/nl-nl/nieuws/2026/11/stijging-uitstoot-broeikasgassen-in-2025",
    },
  ],
  related: ["broeikaseffect", "zeespiegelstijging-nederland", "hittegolf"],
  published: "2026-12-29",
  updated: "2026-12-29",
};
