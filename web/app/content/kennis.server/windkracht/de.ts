import { translated } from "../article";
import { nl } from "./nl";

export const de = translated(nl, {
  name: "Windstärke",
  title: "Windstärke und die Beaufortskala in km pro Stunde",
  description:
    "Wie viele Kilometer pro Stunde sind Windstärke 5 oder 8? Die Beaufortskala mit Geschwindigkeiten, den Folgen draußen und dem Unterschied zu Böen.",
  heading: "Was bedeutet Windstärke 1 bis 12?",
  answer:
    "Die Windstärke sagt, wie stark der Wind auf der Beaufortskala weht, von 0 (Windstille) bis 12 (Orkan). Windstärke 5 sind 29 bis 38 Kilometer pro Stunde: Auf dem Rad merkst du das deutlich. Ab Windstärke 9, also 75 Kilometern pro Stunde oder mehr, spricht man von Sturm.",
  sections: [
    {
      heading: "Wie viele Kilometer pro Stunde hat jede Windstärke?",
      body: [
        {
          table: {
            caption:
              "Die Beaufortskala. Quelle: KNMI, der niederländische Wetterdienst.",
            head: ["Stärke", "Name", "Km pro Stunde", "Was du merkst"],
            rows: [
              ["0", "Windstille", "0-1", "Rauch steigt gerade auf"],
              ["1", "leiser Zug", "1-5", "Rauch zeigt, woher der Wind kommt"],
              ["2", "leichte Brise", "6-11", "du spürst Wind im Gesicht"],
              ["3", "schwache Brise", "12-19", "Staub wirbelt auf"],
              [
                "4",
                "mäßige Brise",
                "20-28",
                "deine Haare geraten durcheinander",
              ],
              ["5", "frische Brise", "29-38", "Mülltonnen fallen um"],
              ["6", "starker Wind", "39-49", "ein Schirm ist schwer zu halten"],
              ["7", "steifer Wind", "50-61", "Radfahren ist mühsam"],
              ["8", "stürmischer Wind", "62-74", "Vorankommen ist sehr schwer"],
              ["9", "Sturm", "75-88", "Dachziegel fliegen weg"],
              ["10", "schwerer Sturm", "89-102", "Erwachsene werden umgeweht"],
              [
                "11",
                "orkanartiger Sturm",
                "103-117",
                "große Schäden in Wäldern",
              ],
              ["12", "Orkan", "mehr als 117", "Verwüstung"],
            ],
          },
        },
      ],
    },
    {
      heading: "Was ist der Unterschied zwischen Wind und Böen?",
      body: [
        "Die Windstärke ist ein Mittelwert über zehn Minuten. Eine **Böe** ist eine kurze Spitze und kann viel stärker sein. Das KNMI spricht ab 50 Kilometern pro Stunde von Böen und über 100 von sehr schweren Böen.",
        "Für Schäden und Unfälle zählen vor allem die Böen. Deshalb geht es in den [Warnungen des KNMI](/kennis/code-geel-oranje-rood) um Böen und nicht um die Windstärke.",
      ],
    },
    {
      heading: "Wann ist es ein Sturm?",
      body: [
        "Ab Windstärke 9, wenn der Mittelwert über eine ganze Stunde so hoch ist. Bei Windstärke 10 heißt es schwerer Sturm. Der letzte auf der Liste des KNMI war am 27. November 2024: Sturm Conall, mit Windstärke 10 und Böen bis 130 Kilometer pro Stunde auf der Insel Vlieland.",
        "Bei Sturm Poly am 5. Juli 2023 erreichte IJmuiden Windstärke 11 und Böen von 148 Kilometern pro Stunde.",
      ],
    },
    {
      heading: "Warum weht es am Meer stärker?",
      body: [
        "Über dem Wasser bremst kaum etwas den Wind. Über Land tun das Bäume, Häuser und Hügel. Deshalb ist der Wind an der Küste oft ein oder zwei Stärken kräftiger als ein Stück landeinwärts. Bei einer Veranstaltung am Meer wie [Concert at Sea](/evenement/concert-at-sea) lohnt sich also auch ein Blick auf den Wind.",
      ],
    },
  ],
  questions: [
    {
      question: "Wie viele km pro Stunde sind Windstärke 6?",
      answer:
        "Windstärke 6 sind 39 bis 49 Kilometer pro Stunde. Das heißt starker Wind. Einen Schirm zu halten gelingt dann nur mit Mühe.",
    },
    {
      question: "Kann man bei Windstärke 7 Rad fahren?",
      answer:
        "Es geht, ist aber mühsam: Windstärke 7 sind 50 bis 61 Kilometer pro Stunde. Achte vor allem auf Böen von der Seite, zum Beispiel wenn du hinter einem Gebäude oder Lastwagen hervorkommst.",
    },
    {
      question: "Wie rechnet man Meter pro Sekunde in Kilometer pro Stunde um?",
      answer:
        "Multipliziere mit 3,6. Ein Wind von 10 Metern pro Sekunde hat also 36 Kilometer pro Stunde, und das ist Windstärke 5.",
    },
  ],
  sources: [
    {
      label: "KNMI: die Beaufortskala (Niederländisch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/windschaal-van-beaufort",
    },
    {
      label: "KNMI: Warnungen vor Böen (Niederländisch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/waarschuwingen/windstoten",
    },
    {
      label: "KNMI: Liste der schweren Stürme (Niederländisch)",
      url: "https://www.knmi.nl/nederland-nu/klimatologie/lijsten/zwarestormen",
    },
  ],
});
