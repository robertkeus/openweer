import type { Article } from "./article";

export const broeikaseffect: Article = {
  slug: "broeikaseffect",
  topic: "Klimaat",
  name: "Het broeikaseffect",
  title: "Broeikaseffect: hoe het werkt en wat de mens verandert",
  description:
    "Zonder broeikaseffect was het op aarde gemiddeld -18 graden. Lees hoe broeikasgassen warmte vasthouden, welke dat zijn en hoeveel CO2 er nu in de lucht zit.",
  heading: "Hoe werkt het broeikaseffect?",
  answer:
    "De zon verwarmt de aarde en de aarde straalt die warmte weer uit. Broeikasgassen in de lucht, zoals waterdamp en CO2, houden een deel daarvan vast. Daardoor is het op aarde gemiddeld ongeveer 15 graden in plaats van 18 graden onder nul. Meer broeikasgas betekent dat er meer warmte blijft hangen.",
  sections: [
    {
      heading: "Is het broeikaseffect slecht?",
      body: [
        "Nee, het natuurlijke broeikaseffect maakt leven op aarde mogelijk. Zonder zou het hier gemiddeld 33 graden kouder zijn.",
        "Het probleem is de versterking. Sinds de industrie op gang kwam, brengt de mens er in korte tijd veel broeikasgas bij. De warmte die daardoor extra blijft hangen, laat de aarde opwarmen.",
      ],
    },
    {
      heading: "Welke broeikasgassen zijn er?",
      body: [
        "De belangrijkste gassen die door de mens toenemen, zijn CO2, methaan en lachgas. De cijfers zijn wereldgemiddelden.",
        {
          table: {
            caption:
              "Broeikasgassen in de lucht in 2025. Bron: Wereld Meteorologische Organisatie (WMO), oktober 2026.",
            head: ["Gas", "Hoeveelheid", "Vergeleken met 1750"],
            rows: [
              ["CO2 (koolstofdioxide)", "426,8 ppm", "153%"],
              ["CH4 (methaan)", "1948 ppb", "267%"],
              ["N2O (lachgas)", "339,1 ppb", "126%"],
            ],
          },
        },
        "**Ppm** betekent deeltjes per miljoen: op elke miljoen luchtdeeltjes zijn er bijna 427 van CO2. **Ppb** is per miljard. Dat klinkt weinig, maar de rest van de lucht, vooral stikstof en zuurstof, houdt geen warmte vast.",
      ],
    },
    {
      heading: "En waterdamp dan?",
      body: [
        "Waterdamp zorgt voor bijna twee derde van het natuurlijke broeikaseffect. Toch is het niet de oorzaak van de opwarming. Hoeveel waterdamp er in de lucht zit, hangt af van de temperatuur: warme lucht kan meer waterdamp bevatten.",
        "Waterdamp versterkt dus wat er al gebeurt. Wordt het door CO2 warmer, dan komt er meer waterdamp in de lucht en houdt die nog wat extra warmte vast.",
      ],
    },
    {
      heading: "Hoe snel stijgt de hoeveelheid CO2?",
      body: [
        "Steeds sneller. In de jaren zestig kwam er gemiddeld 0,8 ppm per jaar bij. Tussen 2011 en 2020 was dat 2,4 ppm per jaar. Van 2024 op 2025 ging het om 2,8 ppm.",
        "CO2 blijft lang in de lucht. Als de uitstoot daalt, stijgt de hoeveelheid dus eerst nog door, alleen langzamer. Wat dat voor ons land betekent, lees je bij [klimaatverandering in Nederland](/kennis/klimaatverandering-nederland).",
      ],
    },
  ],
  questions: [
    {
      question:
        "Wat is het verschil tussen het broeikaseffect en klimaatverandering?",
      answer:
        "Het broeikaseffect is het vasthouden van warmte door gassen in de lucht. Dat is er altijd geweest. Klimaatverandering is het gevolg als dat effect sterker wordt, doordat er meer broeikasgas bij komt.",
    },
    {
      question: "Heeft het gat in de ozonlaag met het broeikaseffect te maken?",
      answer:
        "Het zijn twee verschillende dingen. De ozonlaag houdt schadelijke uv-straling van de zon tegen. Het broeikaseffect gaat over warmte die de aarde zelf uitstraalt.",
    },
    {
      question: "Hoeveel CO2 zit er in de lucht?",
      answer:
        "In 2025 was dat wereldwijd gemiddeld 426,8 ppm, volgens de WMO. Dat is 153 procent van de hoeveelheid rond 1750, dus ruim de helft meer.",
    },
  ],
  sources: [
    {
      label: "KNMI: uitleg over het broeikaseffect",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/broeikaseffect",
    },
    {
      label: "KNMI: hoe warmen broeikasgassen de aarde op?",
      url: "https://www.knmi.nl/kennis-en-datacentrum/achtergrond/hoe-warmen-broeikasgassen-de-aarde-op",
    },
    {
      label: "KNMI: waterdamp als broeikasgas",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/broeikasgas-waterdamp/",
    },
    {
      label: "WMO: broeikasgassen opnieuw op recordhoogte (Engels)",
      url: "https://wmo.int/media/press-release/greenhouse-gas-levels-once-again-reach-record-high",
    },
  ],
  related: [
    "klimaatverandering-nederland",
    "zeespiegelstijging-nederland",
    "klimaat-nederland",
  ],
  published: "2026-12-29",
  updated: "2026-12-29",
};
