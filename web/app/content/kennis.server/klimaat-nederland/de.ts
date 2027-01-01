import { translated } from "../article";
import { nl } from "./nl";

export const de = translated(nl, {
  name: "Klima der Niederlande",
  title: "Klima der Niederlande: Temperatur und Regen pro Monat",
  description:
    "Wie warm, nass und sonnig sind die Niederlande? Mittelwerte pro Monat für De Bilt von 1991 bis 2020, Unterschiede je Region und Wetter gegen Klima.",
  heading: "Welches Klima haben die Niederlande?",
  answer:
    "Die Niederlande haben ein gemäßigtes Seeklima: milde Winter, kühle Sommer und Regen in allen Monaten. In De Bilt, in der Mitte des Landes, waren es von 1991 bis 2020 im Schnitt 10,5 Grad und etwa 855 Millimeter Regen pro Jahr. Der Juli ist der wärmste Monat, der Januar der kälteste und der April der trockenste.",
  sections: [
    {
      heading: "Wie warm und nass ist es in den einzelnen Monaten?",
      body: [
        "Die Tabelle zeigt, was in De Bilt in der Mitte des Landes normal ist. Normal heißt hier: der Durchschnitt der dreißig Jahre von 1991 bis 2020. Ein einzelner Monat kann deutlich davon abweichen.",
        {
          table: {
            caption:
              "Mittelwerte pro Monat in De Bilt, 1991-2020. Von OpenRegenradar aus den Tageswerten des KNMI berechnet.",
            head: ["Monat", "Mittel", "Tagsüber", "Nachts", "Regen", "Sonne"],
            rows: [
              ["Januar", "3,6 °C", "6,1 °C", "0,9 °C", "71 mm", "67 Stunden"],
              ["Februar", "3,9 °C", "7,0 °C", "0,7 °C", "63 mm", "90 Stunden"],
              ["März", "6,5 °C", "10,5 °C", "2,4 °C", "58 mm", "139 Stunden"],
              ["April", "9,9 °C", "14,8 °C", "4,5 °C", "42 mm", "189 Stunden"],
              ["Mai", "13,4 °C", "18,3 °C", "8,0 °C", "59 mm", "217 Stunden"],
              ["Juni", "16,1 °C", "20,9 °C", "10,8 °C", "71 mm", "207 Stunden"],
              ["Juli", "18,2 °C", "23,1 °C", "13,0 °C", "85 mm", "214 Stunden"],
              [
                "August",
                "17,8 °C",
                "22,9 °C",
                "12,5 °C",
                "84 mm",
                "196 Stunden",
              ],
              [
                "September",
                "14,7 °C",
                "19,5 °C",
                "10,0 °C",
                "78 mm",
                "153 Stunden",
              ],
              [
                "Oktober",
                "10,9 °C",
                "14,8 °C",
                "7,1 °C",
                "81 mm",
                "119 Stunden",
              ],
              ["November", "7,0 °C", "9,9 °C", "3,9 °C", "80 mm", "67 Stunden"],
              ["Dezember", "4,2 °C", "6,7 °C", "1,6 °C", "84 mm", "56 Stunden"],
            ],
            rainColumn: 4,
          },
        },
        "Auffällig: Der Sommer ist nicht trocken. Im Juli und August fällt im Schnitt so viel Regen wie im Dezember. Der Unterschied liegt in der Art. Im Winter regnet es lange und sanft, im Sommer kurz und kräftig.",
      ],
    },
    {
      heading: "Wo ist es am wärmsten, am nassesten und am sonnigsten?",
      body: [
        "Die Unterschiede im Land sind klein, aber spürbar. Das Meer wirkt wie ein Puffer: An der Küste sind die Sommer kühler und die Winter milder als im Osten.",
        {
          table: {
            caption:
              "Mittelwerte pro Jahr, 1991-2020. Von OpenRegenradar aus den Tageswerten des KNMI berechnet.",
            head: [
              "Station",
              "Temperatur",
              "Regen",
              "Sonne",
              "Sommertage",
              "Frosttage",
            ],
            rows: [
              ["De Kooy", "10,5 °C", "787 mm", "1888 Stunden", "11", "35"],
              ["Leeuwarden", "9,9 °C", "829 mm", "1789 Stunden", "15", "51"],
              ["Eelde", "9,8 °C", "805 mm", "1683 Stunden", "24", "63"],
              ["Twente", "10,1 °C", "784 mm", "1685 Stunden", "32", "67"],
              ["Schiphol", "10,6 °C", "850 mm", "1780 Stunden", "22", "43"],
              ["De Bilt", "10,5 °C", "855 mm", "1715 Stunden", "28", "53"],
              ["Rotterdam", "10,7 °C", "882 mm", "1752 Stunden", "24", "47"],
              ["Vlissingen", "11,2 °C", "759 mm", "1887 Stunden", "17", "20"],
              ["Eindhoven", "10,7 °C", "749 mm", "1732 Stunden", "37", "58"],
              ["Maastricht", "10,7 °C", "757 mm", "1696 Stunden", "36", "51"],
            ],
            rainColumn: 2,
          },
        },
        "Ein **Sommertag** ist ein Tag mit 25 Grad oder mehr. Ein **Frosttag** ist ein Tag, an dem es irgendwann in den 24 Stunden friert. Eindhoven hat gut dreimal so viele Sommertage wie De Kooy bei Den Helder, ganz im Nordwesten. Vlissingen an der Küste im Südwesten hat die wenigsten Frosttage.",
      ],
    },
    {
      heading: "Was ist der Unterschied zwischen Wetter und Klima?",
      body: [
        "**Wetter** ist das, was du jetzt draußen siehst: ein Schauer, ein warmer Nachmittag, ein Sturm. **Klima** ist das durchschnittliche Wetter über eine lange Zeit, meist dreißig Jahre, mit allem, was darin normalerweise vorkommt.",
        "Ein kalter Winter sagt also wenig über das Klima, und ein heißer Sommer auch nicht. Erst wenn sich der Durchschnitt über Jahrzehnte verschiebt, ändert sich das Klima. In den Niederlanden passiert das: Lies mehr über den [Klimawandel in den Niederlanden](/kennis/klimaatverandering-nederland).",
      ],
    },
    {
      heading: "Welche Jahre waren am extremsten?",
      body: [
        {
          list: [
            "**Kältestes Jahr:** 1963, mit im Schnitt 7,9 Grad in De Bilt.",
            "**Nassestes Jahr:** 1998, mit 1239,6 Millimetern.",
            "**Trockenstes Jahr:** 1921, mit 387,3 Millimetern.",
            "**Sonnigstes Jahr:** 2022, mit 2208,7 Sonnenstunden.",
          ],
        },
        "Die zehn wärmsten Jahre seit 1901 liegen alle im Jahr 2006 oder später.",
      ],
    },
    {
      heading: "Was sagt diese Tabelle nicht?",
      body: [
        "Ein Durchschnitt ist keine Vorhersage. Dass es im Juli normalerweise 23 Grad werden, sagt nichts über deinen Samstag. Schau dafür auf [das Radar und die Vorhersage](/).",
        "Die Zahlen eignen sich auch nicht, um einen Trend abzulesen. Messorte und Instrumente haben sich im Lauf der Jahre geändert, und das KNMI rät deshalb davon ab, diese Tageswerte so zu verwenden.",
      ],
    },
  ],
  questions: [
    {
      question: "Was ist der nasseste Monat des Jahres in den Niederlanden?",
      answer:
        "In De Bilt fällt im Juli im Schnitt der meiste Regen: 85 Millimeter von 1991 bis 2020. August und Dezember liegen mit 84 Millimetern knapp dahinter. Der April ist mit 42 Millimetern der trockenste Monat.",
    },
    {
      question: "Wie viele Tropentage haben die Niederlande pro Jahr?",
      answer:
        "In De Bilt waren es von 1991 bis 2020 im Schnitt fünf pro Jahr. Ein Tropentag ist ein Tag mit 30 Grad oder mehr. Im Sommer 2026 zählte De Bilt elf davon.",
    },
    {
      question: "An wie vielen Tagen im Jahr regnet es in den Niederlanden?",
      answer:
        "An etwa 132 Tagen pro Jahr fällt in De Bilt mindestens 1 Millimeter Regen, gemittelt über 1991 bis 2020. Das ist gut jeder dritte Tag.",
    },
  ],
  sources: [
    {
      label: "KNMI: Tageswerte der Wetterstationen (Niederländisch)",
      url: "https://www.knmi.nl/nederland-nu/klimatologie/daggegevens",
    },
    {
      label: "KNMI: Liste der Jahresextreme (Niederländisch)",
      url: "https://www.knmi.nl/nederland-nu/klimatologie/lijsten/jaarextremen/jaar",
    },
    {
      label: "KNMI: Sommer 2026 (Niederländisch)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/zomer-2026",
    },
    {
      label: "KNMI: Tropentage (Niederländisch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/tropische-dagen",
    },
  ],
});
