import { translated } from "../article";
import { nl } from "./nl";

export const de = translated(nl, {
  name: "Hitzewelle",
  title: "Hitzewelle in den Niederlanden: Definition und Liste",
  description:
    "Eine Hitzewelle sind in den Niederlanden mindestens fünf Tage mit 25 Grad oder mehr in De Bilt, davon drei mit 30 oder mehr. Alle Hitzewellen seit 1901.",
  heading: "Wann ist es eine Hitzewelle?",
  answer:
    "In den Niederlanden ist es eine Hitzewelle, wenn es in De Bilt mindestens fünf Tage hintereinander 25 Grad oder wärmer ist und an mindestens drei dieser Tage 30 Grad oder wärmer. Seit 1901 gab es vierzig davon. Die letzte dauerte vom 18. bis zum 29. Juni 2026.",
  sections: [
    {
      heading: "Warum zählt nur De Bilt?",
      body: [
        "Der niederländische Wetterdienst KNMI nutzt eine feste Messstation in der Mitte des Landes, um die Jahre fair vergleichen zu können. Deshalb können es in der Provinz Limburg schon eine Woche lang 30 Grad sein, ohne dass es landesweit eine Hitzewelle gibt. Oft ist dann von einer regionalen Hitzewelle die Rede.",
        "Ein **Sommertag** (zomerse dag) ist ein Tag mit 25 Grad oder mehr, ein **Tropentag** (tropische dag) ein Tag mit 30 Grad oder mehr, in Deutschland auch Hitzetag genannt. Eine Hitzewelle sind also mindestens fünf Sommertage in Folge mit drei Tropentagen darunter.",
      ],
    },
    {
      heading: "Welche Hitzewellen gab es in den Niederlanden?",
      body: [
        "Von den vierzig offiziellen Hitzewellen seit 1901 waren siebzehn im Jahr 2001 oder später. Zwischen 1950 und 1975 gab es keine einzige.",
        {
          table: {
            caption:
              "Offizielle Hitzewellen in De Bilt. Quelle: KNMI, Liste der Hitzewellen, Stand 28. Dezember 2026.",
            head: ["Zeitraum", "Anzahl", "Jahre"],
            rows: [
              [
                "1901-1950",
                "14",
                "1911 (2), 1922, 1923, 1930, 1936, 1941 (2), 1947 (4), 1948, 1950",
              ],
              [
                "1951-2000",
                "9",
                "1975, 1976, 1982, 1983, 1990, 1994, 1995, 1997, 1999",
              ],
              [
                "2001-2026",
                "17",
                "2001, 2003, 2004, 2005, 2006 (2), 2013, 2015, 2018 (2), 2019 (2), 2020, 2022, 2025 (2), 2026",
              ],
            ],
          },
        },
        {
          list: [
            "**Längste:** 29. Juli bis 15. August 1975, 18 Tage.",
            "**Meiste Tropentage:** 1976, mit 10 von 17 Tagen über 30 Grad.",
            "**Letzte:** 18. bis 29. Juni 2026, mit 36,8 Grad in De Bilt am 26. Juni.",
          ],
        },
      ],
    },
    {
      heading: "Was war die höchste Temperatur in den Niederlanden?",
      body: [
        "40,7 Grad, am 25. Juli 2019 in Gilze-Rijen. Der alte Rekord von 38,6 Grad stammte aus dem Jahr 1944. Im Juni 2026 kam die KNMI-Station in Ell auf 39,4 Grad. Am 26. Juni 2026 galt zum ersten Mal [Code Rot](/kennis/code-geel-oranje-rood) wegen Hitze.",
      ],
    },
    {
      heading: "Was tust du bei Hitze?",
      body: [
        "Bei anhaltender Hitze startet das niederländische Gesundheitsinstitut RIVM den nationalen Hitzeplan. Die Ratschläge in Kürze:",
        {
          list: [
            "Trink genug, auch wenn du keinen Durst hast.",
            "Halte deine Wohnung mit Sonnenschutz oder einem Ventilator kühl und öffne die Fenster, wenn es draußen abgekühlt ist.",
            "Erledige Anstrengendes vor 12 Uhr oder nach 18 Uhr.",
            "Achte auf ältere Menschen, chronisch Kranke und Menschen, die allein leben.",
          ],
        },
        "Kopfschmerzen, Schwindel, Müdigkeit und starker Durst sind Zeichen, dass jemandem zu warm wird. Bring die Person an einen kühlen Ort und gib ihr Wasser. Wird es nicht besser, ruf die Hausarztpraxis an. Bei Lebensgefahr wählst du 112.",
        "Diese Seite ist kein medizinischer Rat. Sieh für deine eigene Situation auf der Website des RIVM nach oder frag in deiner Hausarztpraxis.",
      ],
    },
    {
      heading: "Gibt es durch den Klimawandel mehr Hitzewellen?",
      body: [
        "Hitze wie Ende Juni 2026 kommt im heutigen Klima im Juni etwa einmal in zwanzig Jahren vor. Anfang des letzten Jahrhunderts war sie laut KNMI nahezu unmöglich. Mehr dazu liest du unter [Klimawandel in den Niederlanden](/kennis/klimaatverandering-nederland).",
      ],
    },
  ],
  questions: [
    {
      question: "Wie viele Tage dauert eine Hitzewelle mindestens?",
      answer:
        "Fünf Tage. An allen muss es in De Bilt 25 Grad oder wärmer sein und an mindestens drei Tagen 30 Grad oder wärmer. Diese drei müssen nicht aufeinander folgen.",
    },
    {
      question: "Kann es im September noch eine Hitzewelle geben?",
      answer:
        "Seit 1901 hat keine im September begonnen. Der späteste Beginn war der 26. August, im Jahr 1930. Warme Tage gibt es im September zwar noch, aber keine Reihe von fünf mit drei Tropentagen.",
    },
    {
      question: "Was ist Hitzestress?",
      answer:
        "Hitzestress ist die Belastung deines Körpers durch Wärme. Sie hängt nicht nur von der Temperatur ab, sondern auch von Luftfeuchtigkeit, Sonne und Wind. In feuchter Luft verdunstet Schweiß schlechter und du wirst deine Wärme schwerer los.",
    },
  ],
  sources: [
    {
      label: "KNMI: Hitzewellen erklärt (Niederländisch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/hittegolf",
    },
    {
      label: "KNMI: Liste der Hitzewellen seit 1901 (Niederländisch)",
      url: "https://www.knmi.nl/nederland-nu/klimatologie/lijsten/hittegolven",
    },
    {
      label: "KNMI: Sommer 2026 (Niederländisch)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/zomer-2026",
    },
    {
      label: "KNMI: Hitze vom Juni 2026 und Klimawandel (Niederländisch)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/hitte-van-vorige-week-was-zonder-klimaatverandering-vrijwel-onmogelijk-geweest",
    },
    {
      label: "KNMI: Temperatur knackt die 40-Grad-Marke (Niederländisch)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/temperatuur-door-historische-grens-van-40-c",
    },
    {
      label: "RIVM: nationaler Hitzeplan (Niederländisch)",
      url: "https://www.rivm.nl/hitte/nationaal-hitteplan",
    },
  ],
});
