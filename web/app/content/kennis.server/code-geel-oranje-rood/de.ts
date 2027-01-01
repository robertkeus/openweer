import { translated } from "../article";
import { nl } from "./nl";

export const de = translated(nl, {
  name: "Code Gelb, Orange und Rot",
  title: "Wettercodes Gelb, Orange und Rot in den Niederlanden",
  description:
    "Was bedeuten Code Gelb, Orange und Rot des KNMI? Bei welchem Wind, Regen, Hitze, Nebel oder Schnee sie gelten, wer sie festlegt und was du dann tun solltest.",
  heading: "Was bedeuten Code Gelb, Orange und Rot?",
  answer:
    "Mit Farbcodes warnt der niederländische Wetterdienst KNMI vor gefährlichem Wetter. Code Gelb heißt: Gefährliches Wetter ist möglich, sei aufmerksam. Code Orange heißt: Die Gefahr ist groß und die Folgen sind groß, sei vorbereitet. Code Rot ist der Wetteralarm: Das Wetter kann das öffentliche Leben lahmlegen, also handle und folge den Anweisungen.",
  sections: [
    {
      heading: "Welcher Code gilt bei welchem Wetter?",
      body: [
        "Das KNMI arbeitet mit Richtwerten. Das sind die wichtigsten:",
        {
          table: {
            caption:
              "Richtwerte des KNMI je Wetterart. Orange und Rot haben dieselben Grenzen; die erwarteten Folgen entscheiden, welcher der beiden Codes gilt.",
            head: ["Wetter", "Code Gelb", "Code Orange oder Rot"],
            rows: [
              [
                "Böen",
                "ab 75 km/h",
                "ab 100 km/h (im Winter an der Küste 120)",
              ],
              ["Regen", "50 mm in 24 Stunden", "mehr als 75 mm in 24 Stunden"],
              [
                "Gewitter",
                "Böen ab 60 km/h oder 30 mm in einer Stunde",
                "Böen ab 75 km/h oder 50 mm in einer Stunde",
              ],
              [
                "Schnee",
                "bis 5 cm in 6 Stunden",
                "ab 5 cm in 6 Stunden oder 3 cm in einer Stunde",
              ],
              ["Nebel", "Sicht unter 200 Metern", "Sicht unter 10 Metern"],
              [
                "Hitze",
                "nationaler Hitzeplan aktiv oder ein Tag mit 35 °C",
                "drei Tage mit 34 °C, zwei Tage mit 36 °C oder ein Tag mit 38 °C",
              ],
              [
                "Kälte",
                "gefühlte Temperatur von −15 °C",
                "gefühlte Temperatur von −20 °C",
              ],
            ],
          },
        },
        "Im Winter liegt die Grenze für Code Gelb an der Küste höher: Böen ab 90 Kilometern pro Stunde. Dort sind Menschen und Gebäude mehr Wind gewohnt.",
      ],
    },
    {
      heading: "Was ist der Unterschied zwischen Code Orange und Code Rot?",
      body: [
        "Nicht das Wetter selbst, sondern die Folgen. Derselbe Sturm hat an einem vollen Montagmorgen mehr Folgen als in der Nacht zum Montag. Bei [Glatteis](/kennis/ijzel) im Berufsverkehr kann das ganze Land stillstehen.",
        "Deshalb bespricht das KNMI die Folgen zuerst mit einem eigenen Stab, dem Weer Impact Team. Am 26. und 27. Juni 2026 galt zum ersten Mal Code Rot wegen [Hitze](/kennis/hittegolf).",
      ],
    },
    {
      heading: "Für welches Gebiet und wie weit im Voraus?",
      body: [
        "Das KNMI warnt bis zu 48 Stunden im Voraus. Seit November 2026 muss eine Warnung nicht mehr für eine ganze Provinz gelten. Das Gebiet richtet sich jetzt nach dem Wetter. So bekommen weniger Menschen eine Warnung, die sie nicht brauchen.",
      ],
    },
    {
      heading: "Was tust du bei welchem Code?",
      body: [
        {
          list: [
            "**Code Gelb:** Sei aufmerksam. Schau vor dem Losfahren, wie es unterwegs aussieht, vor allem auf dem Rad oder mit Anhänger.",
            "**Code Orange:** Sei vorbereitet. Passe deine Pläne an und sichere lose Gegenstände im Garten.",
            "**Code Rot:** Handle. Fahr nicht los, wenn du nicht musst, und folge den Anweisungen von Behörden und Rettungsdiensten.",
          ],
        },
      ],
    },
    {
      heading: "Wo findest du die aktuellen Warnungen?",
      body: [
        "Beim KNMI selbst, auf knmi.nl. OpenRegenradar zeigt das Regenradar und die Vorhersage, aber keine Warnungen. Nutze OpenRegenradar also nicht, um herauszufinden, ob ein Code gilt.",
      ],
    },
  ],
  questions: [
    {
      question: "Musst du bei Code Rot zu Hause bleiben?",
      answer:
        "Code Rot ist eine Warnung, kein Verbot. Der dringende Rat lautet, nicht loszufahren, wenn es nicht sein muss. Die Behörden können aber eigene Maßnahmen anordnen, und die sind verbindlich.",
    },
    {
      question: "Musst du bei Code Orange oder Rot zur Arbeit?",
      answer:
        "Das regelt der Farbcode nicht. Sprich mit deinem Arbeitgeber und schau, was in deinem Tarif- oder Arbeitsvertrag über Arbeit bei gefährlichem Wetter steht.",
    },
    {
      question: "Gibt es auch Code Grün?",
      answer:
        "Ja. Code Grün heißt, dass keine Warnung gilt. Es kann dann trotzdem regnen oder wehen, aber nicht so stark, dass es für viele Menschen gefährlich wird.",
    },
  ],
  sources: [
    {
      label: "KNMI: wie Warnungen entstehen (Niederländisch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/knmi-waarschuwingen",
    },
    {
      label: "KNMI: Warnungen vor Böen (Niederländisch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/waarschuwingen/windstoten",
    },
    {
      label: "KNMI: Sommer 2026 (Niederländisch)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/zomer-2026",
    },
  ],
});
