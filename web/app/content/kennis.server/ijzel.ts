import type { Article } from "./article";

export const ijzel: Article = {
  slug: "ijzel",
  topic: "Gevaarlijk weer",
  name: "IJzel",
  title: "Wat is ijzel? Verschil met ijsregen, sneeuw en hagel",
  description:
    "IJzel is regen die bevriest zodra die de grond raakt. Lees hoe ijzel ontstaat, waarom die zo glad is, wat het verschil is met ijsregen en wat je dan doet.",
  heading: "Wat is ijzel?",
  answer:
    "IJzel is regen die bevriest op het moment dat die de grond raakt. De druppels vallen vloeibaar uit de wolk, maar de weg of de stoep is kouder dan nul graden. Zo ontstaat een dunne, doorzichtige laag ijs. Je ziet die nauwelijks, en daarom is ijzel zo gevaarlijk.",
  sections: [
    {
      heading: "Hoe ontstaat ijzel?",
      body: [
        "Meestal aan het eind van een vorstperiode. Er stroomt dan zachte lucht binnen, maar die is lichter en schuift over de koude lucht heen. Een paar honderd meter boven de grond is het dan boven nul, terwijl het beneden nog vriest.",
        "Neerslag smelt in die warme laag tot regen en valt daarna op een bevroren ondergrond. Daar wordt de regen meteen ijs.",
      ],
    },
    {
      heading: "Wat is het verschil met ijsregen, hagel en sneeuw?",
      body: [
        {
          table: {
            caption: "Vormen van winterse neerslag.",
            head: ["Soort", "Wat valt er?", "Waar bevriest het?"],
            rows: [
              ["IJzel", "vloeibare regen", "op de grond"],
              [
                "IJsregen",
                "doorzichtige ijskorrels",
                "in de lucht, vlak erboven",
              ],
              ["Hagel", "harde ijsballen", "hoog in een buienwolk"],
              ["Sneeuw", "vlokken", "in de wolk, uit waterdamp"],
            ],
          },
        },
        "IJsregen stuitert en ligt los op de weg. IJzel plakt eraan vast. Daarom is strooien bij ijzel lastiger, zeker als de regen het zout wegspoelt.",
      ],
    },
    {
      heading: "Waarom is ijzel zo moeilijk te voorspellen?",
      body: [
        "Een halve graad maakt het verschil tussen een natte weg en een ijsbaan. Ook moet precies bekend zijn hoe dik de laag koude lucht is en hoe koud de grond nog is. Het KNMI noemt ijzel daarom lastig te verwachten.",
        "Op een regenradar zie je alleen dat er neerslag valt, niet of die op jouw stoep bevriest. Ook OpenWeer kan dat niet laten zien. Kijk bij vorst dus altijd naar de waarschuwingen van het KNMI.",
      ],
    },
    {
      heading: "Wat doe je bij ijzel?",
      body: [
        {
          list: [
            "Stel je reis uit als het kan. Na een paar uur dooi is het meeste ijs weg.",
            "Moet je toch weg, rijd dan langzaam, houd veel afstand en rem voorzichtig.",
            "Loop op gras of grind in plaats van op tegels.",
            "Kijk voor de situatie op de weg op rwsverkeersinfo.nl.",
          ],
        },
      ],
    },
    {
      heading: "Hoe vaak komt ijzel voor?",
      body: [
        "Zware ijzel is zeldzaam, maar niet uitzonderlijk. Vóór de ijzel van 22 en 23 januari 2026 gaf het KNMI er sinds 2010 34 keer [code oranje of rood](/kennis/code-geel-oranje-rood) voor. Op 23 januari 2026 gold code oranje in het noorden.",
        "In het nieuws heet bijna alle gladheid ijzel. Voor een weerkundige is het alleen ijzel als er regen bevriest. Water dat na een natte dag bevriest, heet opvriezing.",
      ],
    },
  ],
  questions: [
    {
      question: "Kan het ijzelen als het boven nul is?",
      answer:
        "Ja. Een thermometer meet de lucht op anderhalve meter hoogte. De grond kan dan nog onder nul zijn, vooral na een paar dagen vorst. Bruggen en viaducten worden vaak als eerste glad.",
    },
    {
      question: "Wat is het verschil tussen ijzel en ijsregen?",
      answer:
        "Bij ijzel bevriest de regen pas op de grond. Bij ijsregen zijn de druppels al in de lucht bevroren en vallen er kleine, doorzichtige ijskorrels.",
    },
    {
      question: "Hoe lang blijft ijzel liggen?",
      answer:
        "Dat hangt af van hoe snel het gaat dooien. Vaak is het na een paar uur voorbij, omdat de zachte lucht dan ook de grond bereikt. Als de kou blijft, kan het een dag of langer duren.",
    },
  ],
  sources: [
    {
      label: "KNMI: waarschuwingen voor gladheid",
      url: "https://www.knmi.nl/kennis-en-datacentrum/waarschuwingen/gladheid",
    },
    {
      label: "KNMI: liveblog over ijzel, 22 en 23 januari 2026",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/liveblog-gladheid-door-ijzel-22-23-januari-2026",
    },
  ],
  related: ["code-geel-oranje-rood", "windkracht", "regenradar"],
  published: "2026-12-29",
  updated: "2026-12-29",
};
