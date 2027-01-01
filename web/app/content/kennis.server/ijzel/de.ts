import { translated } from "../article";
import { nl } from "./nl";

export const de = translated(nl, {
  name: "Glatteis",
  title: "Was ist Glatteis? Eiskörner, Schnee und Hagel im Vergleich",
  description:
    "Glatteis ist Regen, der gefriert, sobald er den Boden berührt. Lies, wie es entsteht, warum es so rutschig ist, was Eiskörner sind und was du dann tust.",
  heading: "Was ist Glatteis?",
  answer:
    "Glatteis ist Regen, der in dem Moment gefriert, in dem er den Boden berührt. Die Tropfen fallen flüssig aus der Wolke, aber Straße oder Gehweg sind kälter als null Grad. So entsteht eine dünne, durchsichtige Eisschicht. Du siehst sie kaum, und genau das macht Glatteis so gefährlich.",
  sections: [
    {
      heading: "Wie entsteht Glatteis?",
      body: [
        "Meistens am Ende einer Frostperiode. Dann strömt milde Luft heran, die aber leichter ist und sich über die kalte Luft schiebt. Ein paar Hundert Meter über dem Boden liegt die Temperatur dann über null, während es unten noch friert.",
        "Niederschlag schmilzt in dieser warmen Schicht zu Regen und fällt danach auf gefrorenen Boden. Dort wird der Regen sofort zu Eis.",
      ],
    },
    {
      heading: "Was ist der Unterschied zu Eiskörnern, Hagel und Schnee?",
      body: [
        {
          table: {
            caption: "Formen von Winterniederschlag.",
            head: ["Art", "Was fällt?", "Wo gefriert es?"],
            rows: [
              ["Glatteis", "flüssiger Regen", "am Boden"],
              [
                "Eiskörner",
                "durchsichtige Körner aus Eis",
                "in der Luft, kurz über dem Boden",
              ],
              ["Hagel", "harte Eiskugeln", "hoch oben in einer Schauerwolke"],
              ["Schnee", "Flocken", "in der Wolke, aus Wasserdampf"],
            ],
          },
        },
        "Eiskörner springen und liegen lose auf der Straße. Glatteis klebt daran fest. Deshalb ist Streuen bei Glatteis schwieriger, vor allem wenn der Regen das Salz wegspült.",
      ],
    },
    {
      heading: "Warum ist Glatteis so schwer vorherzusagen?",
      body: [
        "Ein halbes Grad macht den Unterschied zwischen einer nassen Straße und einer Eisbahn. Außerdem muss genau bekannt sein, wie dick die kalte Luftschicht ist und wie kalt der Boden noch ist. Der niederländische Wetterdienst KNMI nennt Glatteis deshalb schwer vorhersagbar.",
        "Auf einem Regenradar siehst du nur, dass Niederschlag fällt, nicht, ob er auf deinem Gehweg gefriert. Auch OpenRegenradar kann das nicht zeigen. Schau bei Frost also immer auf die Warnungen des KNMI, in Deutschland auf die des DWD.",
      ],
    },
    {
      heading: "Was tust du bei Glatteis?",
      body: [
        {
          list: [
            "Verschieb deine Fahrt, wenn es geht. Nach ein paar Stunden Tauwetter ist das meiste Eis weg.",
            "Musst du trotzdem los, fahr langsam, halte viel Abstand und brems vorsichtig.",
            "Geh auf Gras oder Kies statt auf Gehwegplatten.",
            "Wie es auf niederländischen Straßen aussieht, siehst du auf rwsverkeersinfo.nl.",
          ],
        },
      ],
    },
    {
      heading: "Wie oft kommt Glatteis vor?",
      body: [
        "Starkes Glatteis ist in den Niederlanden selten, aber keine Ausnahme. Vor dem Glatteis vom 22. und 23. Januar 2026 hatte das KNMI dafür seit 2010 34-mal [Code Orange oder Rot](/kennis/code-geel-oranje-rood) ausgegeben. Am 23. Januar 2026 galt im Norden Code Orange.",
        "In den Nachrichten heißt fast jede Glätte Glatteis. Für Wetterfachleute ist es nur dann Glatteis, wenn Regen gefriert. Wasser, das nach einem nassen Tag gefriert, heißt überfrierende Nässe.",
      ],
    },
  ],
  questions: [
    {
      question: "Kann es Glatteis geben, wenn es über null Grad ist?",
      answer:
        "Ja. Ein Thermometer misst die Luft in anderthalb Metern Höhe. Der Boden kann dann noch unter null sein, vor allem nach ein paar Frosttagen. Brücken werden oft als Erstes glatt.",
    },
    {
      question: "Was ist der Unterschied zwischen Glatteis und Eiskörnern?",
      answer:
        "Bei Glatteis gefriert der Regen erst am Boden. Bei Eiskörnern sind die Tropfen schon in der Luft gefroren und es fallen kleine, durchsichtige Körner aus Eis.",
    },
    {
      question: "Wie lange bleibt Glatteis liegen?",
      answer:
        "Das hängt davon ab, wie schnell es taut. Oft ist es nach ein paar Stunden vorbei, weil die milde Luft dann auch den Boden erreicht. Bleibt die Kälte, kann es einen Tag oder länger dauern.",
    },
  ],
  sources: [
    {
      label: "KNMI: Warnungen vor Glätte (Niederländisch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/waarschuwingen/gladheid",
    },
    {
      label:
        "KNMI: Liveblog zum Glatteis, 22. und 23. Januar 2026 (Niederländisch)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/liveblog-gladheid-door-ijzel-22-23-januari-2026",
    },
  ],
});
