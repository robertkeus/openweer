import { translated } from "../article";
import { nl } from "./nl";

export const de = translated(nl, {
  name: "Der Treibhauseffekt",
  title: "Treibhauseffekt: wie er wirkt und was sich ändert",
  description:
    "Ohne Treibhauseffekt wären es auf der Erde im Schnitt -18 Grad. Lies, wie Treibhausgase Wärme festhalten, welche es gibt und wie viel CO2 in der Luft ist.",
  heading: "Wie funktioniert der Treibhauseffekt?",
  answer:
    "Die Sonne erwärmt die Erde und die Erde strahlt diese Wärme wieder ab. Treibhausgase in der Luft, zum Beispiel Wasserdampf und CO2, halten einen Teil davon fest. Deshalb sind es auf der Erde im Schnitt etwa 15 Grad statt 18 Grad unter null. Mehr Treibhausgas bedeutet, dass mehr Wärme bleibt.",
  sections: [
    {
      heading: "Ist der Treibhauseffekt schlecht?",
      body: [
        "Nein, der natürliche Treibhauseffekt macht das Leben auf der Erde erst möglich. Ohne ihn wäre es hier im Schnitt 33 Grad kälter.",
        "Das Problem ist, dass er stärker wird. Seit Beginn der Industrialisierung hat der Mensch in kurzer Zeit viel Treibhausgas hinzugefügt. Die Wärme, die dadurch zusätzlich bleibt, heizt die Erde auf.",
      ],
    },
    {
      heading: "Welche Treibhausgase gibt es?",
      body: [
        "Die wichtigsten Gase, die durch den Menschen zunehmen, sind CO2, Methan und Lachgas. Die Zahlen sind weltweite Mittelwerte.",
        {
          table: {
            caption:
              "Treibhausgase in der Luft im Jahr 2025. Quelle: Weltorganisation für Meteorologie (WMO), Oktober 2026.",
            head: ["Gas", "Menge", "Verglichen mit 1750"],
            rows: [
              ["CO2 (Kohlendioxid)", "426,8 ppm", "153 %"],
              ["CH4 (Methan)", "1948 ppb", "267 %"],
              ["N2O (Lachgas)", "339,1 ppb", "126 %"],
            ],
          },
        },
        "**Ppm** heißt Teile pro Million: Von einer Million Luftteilchen sind fast 427 CO2. **Ppb** heißt Teile pro Milliarde. Das klingt nach wenig, aber der Rest der Luft, vor allem Stickstoff und Sauerstoff, hält keine Wärme fest.",
      ],
    },
    {
      heading: "Und was ist mit Wasserdampf?",
      body: [
        "Wasserdampf macht fast zwei Drittel des natürlichen Treibhauseffekts aus. Trotzdem ist er nicht die Ursache der Erwärmung. Wie viel Wasserdampf in der Luft ist, hängt von der Temperatur ab: Warme Luft kann mehr davon aufnehmen.",
        "Wasserdampf verstärkt also, was ohnehin passiert. Wird es durch CO2 wärmer, gelangt mehr Wasserdampf in die Luft, und der hält noch etwas mehr Wärme fest.",
      ],
    },
    {
      heading: "Wie schnell steigt die Menge an CO2?",
      body: [
        "Immer schneller. In den Sechzigerjahren kamen im Schnitt 0,8 ppm pro Jahr hinzu. Zwischen 2011 und 2020 waren es 2,4 ppm pro Jahr. Von 2024 auf 2025 waren es 2,8 ppm.",
        "CO2 bleibt lange in der Luft. Wenn der Ausstoß sinkt, steigt die Menge deshalb zunächst weiter, nur langsamer. Was das für die Niederlande bedeutet, liest du unter [Klimawandel in den Niederlanden](/kennis/klimaatverandering-nederland).",
      ],
    },
  ],
  questions: [
    {
      question:
        "Was ist der Unterschied zwischen Treibhauseffekt und Klimawandel?",
      answer:
        "Beim Treibhauseffekt halten Gase in der Luft Wärme fest. Das war schon immer so. Der Klimawandel ist die Folge, wenn dieser Effekt stärker wird, weil mehr Treibhausgas hinzukommt.",
    },
    {
      question: "Hat das Ozonloch mit dem Treibhauseffekt zu tun?",
      answer:
        "Das sind zwei verschiedene Dinge. Die Ozonschicht hält schädliche UV-Strahlung der Sonne ab. Beim Treibhauseffekt geht es um Wärme, die die Erde selbst abstrahlt.",
    },
    {
      question: "Wie viel CO2 ist in der Luft?",
      answer:
        "2025 waren es laut WMO weltweit im Schnitt 426,8 ppm. Das sind 153 Prozent der Menge um 1750, also gut die Hälfte mehr.",
    },
  ],
  sources: [
    {
      label: "KNMI: der Treibhauseffekt erklärt (Niederländisch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/broeikaseffect",
    },
    {
      label: "KNMI: Wie erwärmen Treibhausgase die Erde? (Niederländisch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/achtergrond/hoe-warmen-broeikasgassen-de-aarde-op",
    },
    {
      label: "KNMI: Wasserdampf als Treibhausgas (Niederländisch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/broeikasgas-waterdamp/",
    },
    {
      label: "WMO: Treibhausgase erneut auf Rekordhoch (Englisch)",
      url: "https://wmo.int/media/press-release/greenhouse-gas-levels-once-again-reach-record-high",
    },
  ],
});
