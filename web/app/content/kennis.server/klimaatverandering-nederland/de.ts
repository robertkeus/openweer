import { translated } from "../article";
import { nl } from "./nl";

export const de = translated(nl, {
  name: "Klimawandel in den Niederlanden",
  title: "Klimawandel in den Niederlanden: Was merkst du davon?",
  description:
    "Die Niederlande werden wärmer, mit trockeneren Sommern und nasseren Wintern. Messwerte bis 2026 und die KNMI-Szenarien für 2050 und 2100, mit Quellen.",
  heading: "Was merkst du vom Klimawandel in den Niederlanden?",
  answer:
    "Die Niederlande werden wärmer, der Meeresspiegel steigt und Hitze kommt öfter vor. Die zehn wärmsten Jahre seit 1901 liegen alle im Jahr 2006 oder später. Laut den Klimaszenarien des KNMI werden die Sommer trockener und die Winter nasser. Wie stark, hängt vor allem davon ab, wie viel Treibhausgas die Welt noch ausstößt.",
  sections: [
    {
      heading: "Wie viel wärmer ist es geworden?",
      body: [
        "Das sind die wärmsten Jahre in De Bilt seit Beginn der Messungen 1901:",
        {
          table: {
            caption:
              "Die zehn wärmsten Jahre in De Bilt, 1901-2026. Quelle: KNMI, Liste der Jahresextreme. Der Wert für 2026 ist vorläufig.",
            head: ["Jahr", "Mittlere Temperatur"],
            rows: [
              ["2024", "11,8 °C"],
              ["2023", "11,8 °C"],
              ["2026", "11,8 °C (vorläufig)"],
              ["2014", "11,7 °C"],
              ["2020", "11,7 °C"],
              ["2022", "11,6 °C"],
              ["2025", "11,4 °C"],
              ["2018", "11,4 °C"],
              ["2006", "11,2 °C"],
              ["2007", "11,2 °C"],
            ],
          },
        },
        "Zum Vergleich: Der Durchschnitt von 1991 bis 2020 lag bei 10,5 Grad. In einer Meldung vom 28. Dezember 2026 nennt der niederländische Wetterdienst KNMI für 2026 einen vorläufigen Durchschnitt von 11,7 Grad. Liste und Meldung weichen also um ein Zehntel voneinander ab.",
      ],
    },
    {
      heading: "Kommt extreme Hitze durch den Klimawandel?",
      body: [
        "Für jede Hitzewelle lässt sich berechnen, wie viel wahrscheinlicher sie durch den Klimawandel wurde. Das KNMI hat das für die Hitze vom 24. bis 26. Juni 2026 getan. Drei solche Tage kommen im heutigen Klima im Juni etwa einmal in zwanzig Jahren vor. Anfang des letzten Jahrhunderts waren sie nahezu unmöglich.",
        "Das heißt nicht, dass jeder warme Tag am Klimawandel liegt. Das Wetter schwankt weiterhin von Tag zu Tag. Diese Schwankungen gehen jetzt aber von einem höheren Durchschnitt aus. Lies auch, [wann es eine Hitzewelle ist](/kennis/hittegolf).",
      ],
    },
    {
      heading: "Was erwartet das KNMI für 2050 und 2100?",
      body: [
        "Das KNMI rechnet mit Szenarien: möglichen Zukünften, keinen Vorhersagen. Im niedrigen Szenario sinkt der weltweite Ausstoß schnell. Im hohen Szenario steigt er weiter. Die Zahlen sind Änderungen gegenüber 1991-2020.",
        {
          table: {
            caption:
              "Klimaszenarien für die Niederlande. Quelle: KNMI’23, Tabelle 1. Die Spannen sind die Extreme der nassen und der trockenen Variante.",
            head: ["Änderung", "Niedriger Ausstoß", "Hoher Ausstoß"],
            rows: [
              ["Temperatur um 2050", "+0,9 °C", "+1,5 bis 1,6 °C"],
              ["Temperatur um 2100", "+0,9 °C", "+4,1 bis 4,4 °C"],
              ["Regen im Sommer um 2100", "−2 bis −8 %", "−12 bis −29 %"],
              ["Regen im Winter um 2100", "+4 bis +5 %", "+14 bis +24 %"],
              ["Meeresspiegel um 2100", "+26 bis 73 cm", "+59 bis 124 cm"],
            ],
          },
        },
        "Das KNMI nennt keine Wahrscheinlichkeit pro Szenario. Das hohe Szenario ist aber weniger wahrscheinlich geworden. Die Szenarien sind als Grenzen gedacht, innerhalb derer sich die Niederlande vorbereiten können. Lies mehr über den [Anstieg des Meeresspiegels](/kennis/zeespiegelstijging-nederland).",
      ],
    },
    {
      heading: "Liegt es am Menschen?",
      body: [
        "Ja, laut KNMI ist der Mensch die wichtigste Ursache der Erwärmung. Durch das Verbrennen von Kohle, Öl und Gas gelangt mehr CO2 in die Luft, und das hält Wärme fest. Wie das funktioniert, liest du unter [Treibhauseffekt](/kennis/broeikaseffect).",
        "Die Niederlande stießen 2025 laut dem Statistikamt CBS und dem Institut RIVM 36 Prozent weniger Treibhausgas aus als 1990. Das waren allerdings 0,8 Prozent mehr als 2024. Das gesetzliche Ziel sind 55 Prozent weniger im Jahr 2030.",
      ],
    },
    {
      heading: "Was wissen wir nicht sicher?",
      body: [
        {
          list: [
            "**Wie viel die Welt ausstoßen wird.** Das entscheiden Menschen, es ist kein Naturereignis. Deshalb gibt es mehrere Szenarien.",
            "**Wie schnell die Eisschilde schmelzen.** Das ist vor allem für den Meeresspiegel nach 2050 wichtig.",
            "**Wie viel nasser oder trockener es genau wird.** Beim Regen gehen die Modelle weiter auseinander als bei der Temperatur. Deshalb hat jedes Szenario eine nasse und eine trockene Variante.",
          ],
        },
      ],
    },
  ],
  questions: [
    {
      question: "Was war das wärmste Jahr in den Niederlanden?",
      answer:
        "2023 und 2024 waren die wärmsten Jahre seit 1901, beide mit im Schnitt 11,8 Grad in De Bilt. 2026 liegt mit einem vorläufigen Wert von 11,7 oder 11,8 Grad dicht daran.",
    },
    {
      question: "Werden es in den Niederlanden öfter 40 Grad?",
      answer:
        "Zum ersten Mal wurden es am 25. Juli 2019 40 Grad, mit 40,7 Grad in Gilze-Rijen als Rekord. Im Szenario mit hohem Ausstoß erwartet das KNMI am Ende dieses Jahrhunderts fast jedes Jahr 40 Grad. Bei niedrigem Ausstoß bleibt das seltener.",
    },
    {
      question: "Kann es noch kalt werden, wenn sich das Klima erwärmt?",
      answer:
        "Ja. Ein Winter mit Schnee und strengem Frost bleibt möglich, denn das Wetter schwankt von Jahr zu Jahr. Die Wahrscheinlichkeit dafür wird aber kleiner.",
    },
  ],
  sources: [
    {
      label: "KNMI: der Klimastreifen für 2026 (Niederländisch)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/het-klimaatstreepje-kleurt-opnieuw-rood-voor-2026",
    },
    {
      label: "KNMI: Liste der Jahresextreme (Niederländisch)",
      url: "https://www.knmi.nl/nederland-nu/klimatologie/lijsten/jaarextremen/jaar",
    },
    {
      label: "KNMI: Hitze vom Juni 2026 und Klimawandel (Niederländisch)",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/hitte-van-vorige-week-was-zonder-klimaatverandering-vrijwel-onmogelijk-geweest",
    },
    {
      label: "KNMI: Fragen zu den KNMI’23-Klimaszenarien (Niederländisch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/achtergrond/knmi-23-klimaatscenario-s",
    },
    {
      label: "KNMI’23-Klimaszenarien, Bericht für Nutzer (PDF, Niederländisch)",
      url: "https://cdn.knmi.nl/system/about_blocks/files/000/000/001/original/KNMI23_klimaatscenarios_gebruikersrapport_23-03.pdf",
    },
    {
      label: "CBS: Ausstoß von Treibhausgasen 2025 (Niederländisch)",
      url: "https://www.cbs.nl/nl-nl/nieuws/2026/11/stijging-uitstoot-broeikasgassen-in-2025",
    },
  ],
});
