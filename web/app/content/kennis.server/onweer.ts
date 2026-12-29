import type { Article } from "./article";

export const onweer: Article = {
  slug: "onweer",
  topic: "Gevaarlijk weer",
  name: "Onweer",
  title: "Onweer: hoe het ontstaat, afstand en wat je moet doen",
  description:
    "Hoe ontstaat onweer, hoe reken je uit hoe ver het weg is en waar ben je veilig? Met de regel van drie seconden per kilometer en de cijfers van het KNMI.",
  heading: "Hoe ontstaat onweer en wanneer is het gevaarlijk?",
  answer:
    "Onweer ontstaat als warme, vochtige lucht snel opstijgt en hoge buienwolken vormt. In zo'n wolk ontstaat een verschil in elektrische lading, dat zich ontlaadt als bliksem. Hoor je de donder binnen tien seconden na de flits, dan is het onweer minder dan drie kilometer weg en dus gevaarlijk dichtbij.",
  sections: [
    {
      heading: "Hoe ver weg is het onweer?",
      body: [
        "Tel de seconden tussen de flits en de donder en deel door drie. Dat is de afstand in kilometers. Licht zie je meteen, maar geluid doet ongeveer drie seconden over een kilometer.",
        {
          table: {
            caption: "Van seconden naar kilometers.",
            head: ["Seconden na de flits", "Afstand"],
            rows: [
              ["3", "ongeveer 1 km"],
              ["10", "ruim 3 km: gevaarlijk dichtbij"],
              ["15", "ongeveer 5 km"],
              ["30", "ongeveer 10 km"],
            ],
          },
        },
        "Een bui kan snel dichterbij komen. Wacht dus niet tot je bij tien seconden bent, maar ga op tijd naar binnen. Op [de regenradar](/) zie je welke kant de bui op gaat.",
      ],
    },
    {
      heading: "Waar ben je veilig bij onweer?",
      body: [
        {
          list: [
            "**Wel:** in een huis of ander gebouw, in een dichte auto of in een metalen caravan. Het metaal leidt de stroom om je heen naar de grond.",
            "**Niet:** onder een boom, op open water of in een open veld.",
          ],
        },
        "In Nederland overlijden gemiddeld één tot twee mensen per jaar door de bliksem.",
      ],
    },
    {
      heading: "Hoe ontstaan bliksem en donder?",
      body: [
        "Voor onweer is warme, vochtige lucht nodig die snel omhoog gaat. Onweerswolken kunnen in de zomer wel vijftien kilometer hoog worden. Door de stijgende en dalende lucht komt er in de wolk lading op verschillende plekken te zitten.",
        "Als dat verschil te groot wordt, springt er een vonk over: de bliksem. Die maakt de lucht eromheen in een oogwenk gloeiend heet. De lucht zet zo snel uit dat je een knal hoort: de donder.",
        "Een onweersbui koelt de lucht ook af. De temperatuur kan in minder dan een halfuur 10 tot 15 graden dalen.",
      ],
    },
    {
      heading: "Wanneer en waar onweert het het meest?",
      body: [
        "Ongeveer 95 procent van alle ontladingen valt in de zomerhelft van het jaar. Volgens het KNMI liep het aantal dagen met onweer over 1971-2000 uiteen van ruim twintig in het noordoosten tot ongeveer 34 in het zuidwesten van Brabant.",
      ],
    },
    {
      heading: "Wanneer waarschuwt het KNMI?",
      body: [
        "Bij code geel voor onweer verwacht het KNMI windstoten vanaf 60 kilometer per uur, 30 millimeter regen in een uur of hagel tot 2 centimeter. Vanaf code oranje gaat het om windstoten vanaf 75 kilometer per uur, 50 millimeter in een uur of grotere hagel. Meer daarover lees je bij [code geel, oranje en rood](/kennis/code-geel-oranje-rood).",
      ],
    },
    {
      heading: "Kun je onweer voorspellen?",
      body: [
        "Gedeeltelijk. Of er een kans op onweer is, weet je vaak een of twee dagen van tevoren. Of jouw dorp een bui krijgt, zie je pas kort ervoor. Zomerse buien ontstaan en verdwijnen snel, en dat maakt ze ook [op de radar lastig te volgen](/kennis/regenradar).",
        "OpenWeer toont regen, geen bliksem. Een donkere plek op de radar is een zware bui, maar je ziet er niet aan of het onweert.",
      ],
    },
  ],
  questions: [
    {
      question: "Hoeveel seconden zit er tussen bliksem en donder?",
      answer:
        "Ongeveer drie seconden per kilometer afstand. Bij negen seconden is het onweer dus ongeveer drie kilometer weg.",
    },
    {
      question: "Kan het in de winter onweren?",
      answer:
        "Ja, maar het gebeurt minder vaak. Ongeveer 95 procent van de ontladingen valt in de zomerhelft van het jaar.",
    },
  ],
  sources: [
    {
      label: "KNMI: waarschuwingen voor onweersbuien",
      url: "https://www.knmi.nl/kennis-en-datacentrum/waarschuwingen/onweersbuien",
    },
    {
      label: "KNMI: factsheet onweer (pdf)",
      url: "https://cdn.knmi.nl/knmi/pdf/bibliotheek/weerbrochures/FS_Onweer.pdf",
    },
    {
      label: "KNMI: hoe waarschuwingen tot stand komen",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/knmi-waarschuwingen",
    },
  ],
  related: ["code-geel-oranje-rood", "regenradar", "hittegolf"],
  published: "2026-12-29",
  updated: "2026-12-29",
};
