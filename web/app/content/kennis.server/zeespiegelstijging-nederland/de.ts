import { translated } from "../article";
import { nl } from "./nl";

export const de = translated(nl, {
  name: "Anstieg des Meeresspiegels",
  title: "Meeresspiegel in den Niederlanden: Zahlen bis 2100",
  description:
    "An der niederländischen Küste steht das Meer 29 Zentimeter höher als 1890 und steigt immer schneller. Messwerte, Erwartungen bis 2100 und was unsicher ist.",
  heading: "Wie stark steigt der Meeresspiegel in den Niederlanden?",
  answer:
    "An der niederländischen Küste steht das Meer heute 29 Zentimeter höher als 1890. Es steigt schneller als früher: bis 1980 etwa 1,9 Millimeter pro Jahr, in den letzten zehn Jahren etwa 3,2. Das KNMI erwartet um 2100 einen Anstieg von 26 bis 124 Zentimetern, je nach Ausstoß.",
  sections: [
    {
      heading: "Was zeigen die Messungen?",
      body: [
        "Die Niederlande messen den Meeresspiegel schon seit dem neunzehnten Jahrhundert, an festen Orten entlang der Küste. Diese Messreihe ergibt folgendes Bild:",
        {
          table: {
            caption:
              "Tempo des Anstiegs an der niederländischen Küste. Quelle: Compendium voor de Leefomgeving (niederländische Umweltdaten), 1890-2025.",
            head: ["Zeitraum", "Anstieg pro Jahr"],
            rows: [
              ["Bis 1980", "etwa 1,9 mm"],
              ["Ab 1995", "etwa 2,9 mm"],
              ["Letzte zehn Jahre", "etwa 3,2 mm"],
            ],
          },
        },
        "Das Forschungsinstitut Deltares kommt in seinem Meeresspiegelbericht 2026 auf 3,2 Millimeter pro Jahr seit 1993, mit einer Spanne von 0,3 Millimetern. Weltweit betrug der Anstieg von 1993 bis 2025 im Schnitt 3,4 Millimeter pro Jahr.",
        "Von Jahr zu Jahr schwankt der Meeresspiegel deutlich, vor allem durch den Wind. 2024 stand das Meer im Schnitt 16,1 Zentimeter über NAP, dem niederländischen Bezugsniveau: der höchste Stand bisher. 2025 waren es 11,2 Zentimeter. Das heißt nicht, dass der Anstieg aufgehört hat.",
      ],
    },
    {
      heading: "Wie hoch steht das Meer 2050 und 2100?",
      body: [
        "Der niederländische Wetterdienst KNMI rechnet mit einem Szenario mit niedrigem und einem mit hohem Ausstoß von Treibhausgas. Für 2050 macht das wenig Unterschied, für 2100 viel.",
        {
          table: {
            caption:
              "Erwarteter Anstieg an der niederländischen Küste gegenüber 1991-2020. Quelle: KNMI’23, Tabelle 1.",
            head: ["Um", "Niedriger Ausstoß", "Hoher Ausstoß"],
            rows: [
              ["2050", "24 cm (16 bis 34)", "27 cm (19 bis 38)"],
              ["2100", "44 cm (26 bis 73)", "82 cm (59 bis 124)"],
            ],
          },
        },
      ],
    },
    {
      heading: "Warum steigt der Meeresspiegel?",
      body: [
        {
          list: [
            "**Warmes Wasser dehnt sich aus.** Ein wärmerer Ozean braucht mehr Platz.",
            "**Gletscher und Eisschilde schmelzen.** Das Schmelzwasser vom Land landet im Meer. Eis, das schon im Meer schwimmt, zählt fast nicht mit.",
            "**Der Boden sinkt.** An der niederländischen Küste sackt das Land ein wenig ab. Gegenüber dem Land steigt das Meer dann zusätzlich.",
          ],
        },
        "Die ersten beiden Ursachen kommen von der Erwärmung der Erde. Wie die funktioniert, liest du unter [Treibhauseffekt](/kennis/broeikaseffect).",
      ],
    },
    {
      heading: "Was ist unsicher?",
      body: [
        "Die größte Unsicherheit ist das Eis der Antarktis und Grönlands. Zerfällt es schneller, als man heute erwartet, kann das Meer bei hohem Ausstoß 2100 bis zu 2,5 Meter höher stehen. Das KNMI nennt das möglich, kann aber keine Wahrscheinlichkeit angeben.",
        "Sicher ist, dass der Anstieg nach 2100 weitergeht, auch bei niedrigem Ausstoß. Ozeane und Eisschilde reagieren träge.",
      ],
    },
  ],
  questions: [
    {
      question: "Stehen die Niederlande bald unter Wasser?",
      answer:
        "Ein großer Teil der Niederlande liegt schon heute unter dem Meeresspiegel und bleibt durch Deiche, Dünen und Pumpen trocken. Ein höheres Meer macht das schwieriger und teurer. Diese Zahlen beschreiben den Meeresspiegel, nicht die Gefahr einer Überschwemmung.",
    },
    {
      question: "Wie schnell steigt das Meer jetzt?",
      answer:
        "An der niederländischen Küste etwa 3,2 Millimeter pro Jahr. Weltweit lag der Durchschnitt von 1993 bis 2025 bei 3,4 Millimetern pro Jahr.",
    },
  ],
  sources: [
    {
      label:
        "Compendium voor de Leefomgeving: Anstieg des Meeresspiegels 1890-2025 (Niederländisch)",
      url: "https://www.clo.nl/indicatoren/nl022912-zeespiegelstijging-langs-de-nederlandse-kust-en-mondiaal-1890-2025",
    },
    {
      label: "Deltares: Meeresspiegelbericht 2026 (Niederländisch)",
      url: "https://www.deltares.nl/nieuws/nieuwe-zeespiegelmonitor-bevestigt-versnelling-zeespiegelstijging",
    },
    {
      label: "KNMI’23-Klimaszenarien, Bericht für Nutzer (PDF, Niederländisch)",
      url: "https://cdn.knmi.nl/system/about_blocks/files/000/000/001/original/KNMI23_klimaatscenarios_gebruikersrapport_23-03.pdf",
    },
  ],
});
