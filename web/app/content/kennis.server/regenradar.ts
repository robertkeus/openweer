import type { Article } from "./article";

export const regenradar: Article = {
  slug: "regenradar",
  topic: "Meten",
  name: "Regenradar",
  title: "Hoe werkt een regenradar en hoe betrouwbaar is die?",
  description:
    "Een regenradar meet elke vijf minuten waar het regent en schuift de buien vooruit. Lees hoe ver je de voorspelling kunt vertrouwen en wanneer juist niet.",
  heading: "Hoe betrouwbaar is een regenradar?",
  answer:
    "De radar laat goed zien waar het nu regent. De voorspelling is het betrouwbaarst voor het eerste halfuur en wordt daarna snel onzekerder. Bij een groot, rustig regengebied kun je tot ongeveer twee uur vooruitkijken. Bij losse zomerse buien soms nog geen halfuur, want die ontstaan en verdwijnen onderweg.",
  sections: [
    {
      heading: "Hoe werkt een regenradar?",
      body: [
        "Een radar zendt radiogolven uit. Regendruppels, sneeuw en hagel kaatsen een deel terug. Uit de tijd tot de echo volgt de afstand, uit de sterkte hoe hard het regent.",
        "Het KNMI heeft twee van die radars, in Den Helder en in Herwijnen, en gebruikt ook drie Belgische en drie Duitse. Samen geven ze elke vijf minuten een beeld van heel Nederland, met een waarde per vierkante kilometer. OpenWeer gebruikt die beelden.",
      ],
    },
    {
      heading: "Hoe komt de voorspelling voor de komende twee uur tot stand?",
      body: [
        "De computer vergelijkt de laatste beelden, kijkt welke kant de buien op gaan en schuift ze in dezelfde richting door. Dat heet een nowcast. De methode weet dus waar een bui naartoe gaat, maar niet of die onderweg groeit of oplost.",
      ],
    },
    {
      heading: "Hoe ver vooruit kun je de radar vertrouwen?",
      body: [
        "Onderzoekers van onder andere het KNMI bekeken in 2020 ruim 1.500 regenbuien in Nederland. Ze maten na hoeveel tijd de voorspelling niet meer goed leek op de werkelijkheid:",
        {
          table: {
            caption:
              "Hoe lang een nowcast bruikbaar bleef, voor de beste van de vier geteste methoden. Bron: Imhoff e.a., 2020.",
            head: ["Regen duurde", "Bruikbaar tot ongeveer"],
            rows: [
              ["1 uur", "25 minuten vooruit"],
              ["3 uur", "40 minuten vooruit"],
              ["6 uur", "56 minuten vooruit"],
              ["24 uur", "116 minuten vooruit"],
            ],
          },
        },
        "In de winter waren de fouten drie keer zo klein als bij buien in de zomer. Dit onderzoek ging niet over de voorspelling op OpenWeer zelf. Het laat wel zien wat je van deze techniek kunt verwachten.",
      ],
    },
    {
      heading: "Wanneer klopt de radar niet?",
      body: [
        {
          list: [
            "**Achter een zware bui.** Die dempt het signaal, waardoor de regen erachter zwakker lijkt.",
            "**Bij lage bewolking en motregen.** De straal gaat er ver van de radar overheen.",
            "**Bij echo's die geen regen zijn,** zoals vogels, windmolens of de zee. Het KNMI filtert de meeste eruit.",
            "**Bij regen die de grond niet haalt.** In droge lucht verdampen druppels onderweg.",
          ],
        },
      ],
    },
    {
      heading: "Wanneer kun je OpenWeer beter niet gebruiken?",
      body: [
        "OpenWeer is gemaakt voor vragen als: kan ik nu droog naar huis? Voor deze dingen is het niet geschikt:",
        {
          list: [
            "**Je veiligheid bij gevaarlijk weer.** Volg de [waarschuwingen van het KNMI](/kennis/code-geel-oranje-rood) en de hulpdiensten.",
            "**Varen, vliegen of werken op hoogte.** Daar bestaan aparte weerberichten voor.",
            "**Een datum over een paar weken.** Verder dan acht dagen geven we geen verwachting, omdat die niet betrouwbaar is.",
            "**Gladheid of onweer.** Die zie je niet op deze radar.",
          ],
        },
      ],
    },
  ],
  questions: [
    {
      question: "Waarom regent het terwijl de radar droog aangeeft?",
      answer:
        "Meestal is het lichte motregen uit lage wolken, waar de radarstraal overheen gaat. Ook kan er een bui zijn ontstaan na het laatste beeld. Dat beeld is altijd een paar minuten oud.",
    },
    {
      question: "Waarom verschillen regenradars van elkaar?",
      answer:
        "De meeste Nederlandse radars gebruiken dezelfde metingen van het KNMI. Het verschil zit in de voorspelling, in de kleuren en in de ondergrens: de ene site toont ook heel lichte regen, de andere niet.",
    },
    {
      question: "Hoeveel is 1 millimeter regen?",
      answer:
        "Een millimeter regen is een liter water op een vierkante meter. Van 1 millimeter in een uur word je langzaam nat. Vanaf 25 millimeter in een uur spreekt het KNMI van een hoosbui.",
    },
  ],
  sources: [
    {
      label: "KNMI: regenbuien nu nog beter te volgen",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/regenbuien-nu-nog-beter-te-volgen",
    },
    {
      label:
        "Imhoff e.a. (2020): onderzoek naar nowcasting bij 1.533 buien (Engels)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/publicatie/spatial-and-temporal-evaluation-of-radar-rainfall-nowcasting-techniques-on-1-533-events",
    },
    {
      label: "KNMI: extreme neerslag",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/extreme-neerslag",
    },
  ],
  related: ["onweer", "code-geel-oranje-rood", "klimaat-nederland"],
  published: "2026-12-29",
  updated: "2026-12-29",
};
