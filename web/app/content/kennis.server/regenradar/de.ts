import { translated } from "../article";
import { nl } from "./nl";

export const de = translated(nl, {
  name: "Regenradar",
  title: "Wie funktioniert ein Regenradar und wie genau ist es?",
  description:
    "Ein Regenradar misst alle fünf Minuten, wo es regnet, und schiebt die Schauer voraus. Lies, wie weit du der Vorhersage trauen kannst und wann nicht.",
  heading: "Wie zuverlässig ist ein Regenradar?",
  answer:
    "Das Radar zeigt gut, wo es jetzt regnet. Die Vorhersage ist für die erste halbe Stunde am zuverlässigsten und wird danach schnell unsicherer. Bei einem großen, ruhigen Regengebiet kannst du etwa zwei Stunden vorausschauen. Bei einzelnen Sommerschauern manchmal keine halbe Stunde, denn sie entstehen und verschwinden unterwegs.",
  sections: [
    {
      heading: "Wie funktioniert ein Regenradar?",
      body: [
        "Ein Radar sendet Funkwellen aus. Regentropfen, Schnee und Hagel werfen einen Teil davon zurück. Aus der Zeit bis zum Echo ergibt sich die Entfernung, aus der Stärke, wie kräftig es regnet.",
        "Der niederländische Wetterdienst KNMI hat zwei solche Radare, in Den Helder und in Herwijnen, und nutzt auch drei belgische und drei deutsche. Zusammen liefern sie alle fünf Minuten ein Bild der ganzen Niederlande, mit einem Wert pro Quadratkilometer. OpenRegenradar nutzt diese Bilder.",
      ],
    },
    {
      heading: "Wie entsteht die Vorhersage für die nächsten zwei Stunden?",
      body: [
        "Der Computer vergleicht die letzten Bilder, sieht, wohin die Schauer ziehen, und schiebt sie in dieselbe Richtung weiter. Das heißt Nowcast. Die Methode weiß also, wohin ein Schauer zieht, aber nicht, ob er unterwegs wächst oder sich auflöst.",
      ],
    },
    {
      heading: "Wie weit im Voraus kannst du dem Radar trauen?",
      body: [
        "Forschende unter anderem vom KNMI untersuchten 2020 gut 1.500 Regenereignisse in den Niederlanden. Sie maßen, nach welcher Zeit die Vorhersage der Wirklichkeit nicht mehr genug ähnelte:",
        {
          table: {
            caption:
              "Wie lange ein Nowcast brauchbar blieb, für die beste der vier getesteten Methoden. Quelle: Imhoff u. a., 2020.",
            head: ["Dauer des Regens", "Brauchbar bis etwa"],
            rows: [
              ["1 Stunde", "25 Minuten im Voraus"],
              ["3 Stunden", "40 Minuten im Voraus"],
              ["6 Stunden", "56 Minuten im Voraus"],
              ["24 Stunden", "116 Minuten im Voraus"],
            ],
          },
        },
        "Im Winter waren die Fehler dreimal so klein wie bei Schauern im Sommer. In dieser Studie ging es nicht um die Vorhersage von OpenRegenradar selbst. Sie zeigt aber, was du von dieser Technik erwarten kannst.",
      ],
    },
    {
      heading: "Wann liegt das Radar falsch?",
      body: [
        {
          list: [
            "**Hinter einem starken Schauer.** Er dämpft das Signal, sodass der Regen dahinter schwächer wirkt.",
            "**Bei tiefen Wolken und Nieselregen.** Weit weg vom Radar geht der Strahl darüber hinweg.",
            "**Bei Echos, die kein Regen sind,** zum Beispiel Vögel, Windräder oder das Meer. Das KNMI filtert die meisten heraus.",
            "**Bei Regen, der den Boden nicht erreicht.** In trockener Luft verdunsten Tropfen unterwegs.",
          ],
        },
      ],
    },
    {
      heading: "Wann solltest du OpenRegenradar besser nicht nutzen?",
      body: [
        "OpenRegenradar ist für Fragen gemacht wie: Komme ich jetzt trocken nach Hause? Dafür ist es nicht geeignet:",
        {
          list: [
            "**Deine Sicherheit bei gefährlichem Wetter.** Folge den [Warnungen des KNMI](/kennis/code-geel-oranje-rood) und den Rettungsdiensten.",
            "**Segeln, Fliegen oder Arbeiten in der Höhe.** Dafür gibt es eigene Wetterberichte.",
            "**Ein Datum in ein paar Wochen.** Weiter als acht Tage geben wir keine Vorhersage, weil sie nicht zuverlässig ist.",
            "**Glätte oder Gewitter.** Die siehst du auf diesem Radar nicht.",
          ],
        },
      ],
    },
  ],
  questions: [
    {
      question: "Warum regnet es, obwohl das Radar trocken anzeigt?",
      answer:
        "Meistens ist es leichter Nieselregen aus tiefen Wolken, über die der Radarstrahl hinweggeht. Es kann auch ein Schauer nach dem letzten Bild entstanden sein. Dieses Bild ist immer ein paar Minuten alt.",
    },
    {
      question: "Warum unterscheiden sich Regenradare voneinander?",
      answer:
        "Die meisten niederländischen Radare nutzen dieselben Messungen des KNMI. Der Unterschied liegt in der Vorhersage, in den Farben und in der Untergrenze: Die eine Website zeigt auch sehr leichten Regen, die andere nicht.",
    },
    {
      question: "Wie viel ist 1 Millimeter Regen?",
      answer:
        "Ein Millimeter Regen ist ein Liter Wasser auf einem Quadratmeter. Bei 1 Millimeter in einer Stunde wirst du langsam nass. Ab 25 Millimetern in einer Stunde spricht das KNMI von einem Wolkenbruch.",
    },
  ],
  sources: [
    {
      label: "KNMI: Schauer jetzt noch besser zu verfolgen (Niederländisch)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/regenbuien-nu-nog-beter-te-volgen",
    },
    {
      label:
        "Imhoff u. a. (2020): Studie zu Nowcasting bei 1.533 Regenereignissen (Englisch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/publicatie/spatial-and-temporal-evaluation-of-radar-rainfall-nowcasting-techniques-on-1-533-events",
    },
    {
      label: "KNMI: extremer Niederschlag (Niederländisch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/extreme-neerslag",
    },
  ],
});
