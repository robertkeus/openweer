import type { Article } from "./article";

export const windkracht: Article = {
  slug: "windkracht",
  topic: "Meten",
  name: "Windkracht",
  title: "Windkracht en de schaal van Beaufort in km per uur",
  description:
    "Hoeveel kilometer per uur is windkracht 5 of 8? De schaal van Beaufort met snelheden, wat je er buiten van merkt en het verschil tussen wind en windstoten.",
  heading: "Wat betekent windkracht 1 tot en met 12?",
  answer:
    "Windkracht zegt hoe hard het waait op de schaal van Beaufort, van 0 (stil) tot 12 (orkaan). Windkracht 5 is 29 tot 38 kilometer per uur: je merkt het goed op de fiets. Vanaf windkracht 9, dat is 75 kilometer per uur of meer, spreek je van storm.",
  sections: [
    {
      heading: "Hoeveel kilometer per uur is elke windkracht?",
      body: [
        {
          table: {
            caption: "De schaal van Beaufort. Bron: KNMI.",
            head: ["Kracht", "Naam", "Km per uur", "Wat je merkt"],
            rows: [
              ["0", "stil", "0-1", "rook stijgt recht omhoog"],
              ["1", "zwak", "1-5", "aan rook zie je waar de wind vandaan komt"],
              ["2", "zwak", "6-11", "je voelt wind in je gezicht"],
              ["3", "matig", "12-19", "stof waait op"],
              ["4", "matig", "20-28", "je haar raakt in de war"],
              ["5", "vrij krachtig", "29-38", "vuilcontainers waaien om"],
              ["6", "krachtig", "39-49", "een paraplu vasthouden is lastig"],
              ["7", "hard", "50-61", "fietsen is lastig"],
              ["8", "stormachtig", "62-74", "vooruitkomen is heel moeilijk"],
              ["9", "storm", "75-88", "dakpannen waaien weg"],
              ["10", "zware storm", "89-102", "volwassenen waaien om"],
              ["11", "zeer zware storm", "103-117", "grote schade aan bossen"],
              ["12", "orkaan", "meer dan 117", "verwoesting"],
            ],
          },
        },
      ],
    },
    {
      heading: "Wat is het verschil tussen wind en windstoten?",
      body: [
        "Windkracht is een gemiddelde over tien minuten. Een **windstoot** is een korte uitschieter en kan veel harder zijn. Het KNMI spreekt van windstoten vanaf 50 kilometer per uur en van zeer zware windstoten boven de 100.",
        "Voor schade en ongelukken tellen vooral de stoten. Daarom gaan de [waarschuwingen van het KNMI](/kennis/code-geel-oranje-rood) over windstoten en niet over windkracht.",
      ],
    },
    {
      heading: "Wanneer is het een storm?",
      body: [
        "Bij windkracht 9 of meer, als het gemiddelde over een heel uur zo hoog is. Bij windkracht 10 heet het een zware storm. De laatste op de lijst van het KNMI was op 27 november 2024: storm Conall, met windkracht 10 en windstoten tot 130 kilometer per uur op Vlieland.",
        "Bij storm Poly, op 5 juli 2023, haalde IJmuiden windkracht 11 en windstoten van 148 kilometer per uur.",
      ],
    },
    {
      heading: "Waarom waait het aan zee harder?",
      body: [
        "Boven water is er weinig dat de wind afremt. Boven land doen bomen, huizen en heuvels dat wel. Daardoor is het aan de kust vaak één of twee windkrachten harder dan een stuk landinwaarts. Bij een evenement aan zee, zoals [Concert at Sea](/evenement/concert-at-sea), is het dus slim om ook naar de wind te kijken.",
      ],
    },
  ],
  questions: [
    {
      question: "Hoeveel km per uur is windkracht 6?",
      answer:
        "Windkracht 6 is 39 tot en met 49 kilometer per uur. Het heet krachtige wind. Een paraplu vasthouden lukt dan met moeite.",
    },
    {
      question: "Kun je fietsen bij windkracht 7?",
      answer:
        "Het kan, maar het is lastig: windkracht 7 is 50 tot en met 61 kilometer per uur. Let vooral op stoten van opzij, bijvoorbeeld als je achter een gebouw of vrachtwagen vandaan komt.",
    },
    {
      question: "Hoe reken je meter per seconde om naar kilometer per uur?",
      answer:
        "Vermenigvuldig met 3,6. Een wind van 10 meter per seconde is dus 36 kilometer per uur, en dat is windkracht 5.",
    },
  ],
  sources: [
    {
      label: "KNMI: windschaal van Beaufort",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/windschaal-van-beaufort",
    },
    {
      label: "KNMI: waarschuwingen voor windstoten",
      url: "https://www.knmi.nl/kennis-en-datacentrum/waarschuwingen/windstoten",
    },
    {
      label: "KNMI: lijst met zware stormen",
      url: "https://www.knmi.nl/nederland-nu/klimatologie/lijsten/zwarestormen",
    },
  ],
  related: [
    "gevoelstemperatuur",
    "code-geel-oranje-rood",
    "onweer",
    "klimaat-nederland",
  ],
  published: "2026-12-29",
  updated: "2026-12-29",
};
