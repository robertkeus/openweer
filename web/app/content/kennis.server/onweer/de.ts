import { translated } from "../article";
import { nl } from "./nl";

export const de = translated(nl, {
  name: "Gewitter",
  title: "Gewitter: Entstehung, Entfernung und was du tun solltest",
  description:
    "Wie entsteht ein Gewitter, wie berechnest du die Entfernung und wo bist du sicher? Mit der Drei-Sekunden-Regel pro Kilometer und den Zahlen des KNMI.",
  heading: "Wie entsteht ein Gewitter und wann ist es gefährlich?",
  answer:
    "Ein Gewitter entsteht, wenn warme, feuchte Luft schnell aufsteigt und hohe Schauerwolken bildet. In der Wolke entsteht ein Unterschied in der elektrischen Ladung, der sich als Blitz entlädt. Hörst du den Donner innerhalb von zehn Sekunden nach dem Blitz, ist das Gewitter weniger als etwa drei Kilometer entfernt und damit gefährlich nah.",
  sections: [
    {
      heading: "Wie weit ist das Gewitter weg?",
      body: [
        "Zähl die Sekunden zwischen Blitz und Donner und teil sie durch drei. Das ist die Entfernung in Kilometern. Licht siehst du sofort, aber der Schall braucht etwa drei Sekunden für einen Kilometer.",
        {
          table: {
            caption: "Von Sekunden zu Kilometern.",
            head: ["Sekunden nach dem Blitz", "Entfernung"],
            rows: [
              ["3", "etwa 1 km"],
              ["10", "gut 3 km: gefährlich nah"],
              ["15", "etwa 5 km"],
              ["30", "etwa 10 km"],
            ],
          },
        },
        "Ein Gewitter kann schnell näher kommen. Warte also nicht, bis du bei zehn Sekunden bist, sondern geh rechtzeitig nach drinnen. Auf [dem Regenradar](/) siehst du, wohin es zieht.",
      ],
    },
    {
      heading: "Wo bist du bei Gewitter sicher?",
      body: [
        {
          list: [
            "**Sicher:** in einem Haus oder anderen Gebäude, in einem geschlossenen Auto oder einem Wohnwagen aus Metall. Das Metall leitet den Strom um dich herum in den Boden.",
            "**Nicht sicher:** unter einem Baum, auf offenem Wasser oder auf freiem Feld.",
          ],
        },
        "In den Niederlanden sterben im Schnitt ein bis zwei Menschen pro Jahr durch Blitzschlag.",
      ],
    },
    {
      heading: "Wie entstehen Blitz und Donner?",
      body: [
        "Ein Gewitter braucht warme, feuchte Luft, die schnell aufsteigt. Gewitterwolken können im Sommer bis zu fünfzehn Kilometer hoch werden. Durch die auf- und absteigende Luft sammelt sich in der Wolke an verschiedenen Stellen Ladung.",
        "Wird der Unterschied zu groß, springt ein Funke über: der Blitz. Er macht die Luft um sich herum in einem Augenblick glühend heiß. Die Luft dehnt sich so schnell aus, dass du einen Knall hörst: den Donner.",
        "Ein Gewitter kühlt die Luft auch ab. Die Temperatur kann in weniger als einer halben Stunde um 10 bis 15 Grad sinken.",
      ],
    },
    {
      heading: "Wann und wo gewittert es am meisten?",
      body: [
        "Etwa 95 Prozent aller Entladungen fallen in das Sommerhalbjahr. Laut KNMI reichte die Zahl der Gewittertage von 1971 bis 2000 von gut zwanzig im Nordosten der Niederlande bis etwa 34 im Südwesten von Brabant.",
      ],
    },
    {
      heading: "Wann warnt das KNMI?",
      body: [
        "Bei Code Gelb für Gewitter erwartet das KNMI Böen ab 60 Kilometern pro Stunde, 30 Millimeter Regen in einer Stunde oder Hagel bis 2 Zentimeter. Ab Code Orange geht es um Böen ab 75 Kilometern pro Stunde, 50 Millimeter in einer Stunde oder größeren Hagel. Mehr dazu liest du unter [Code Gelb, Orange und Rot](/kennis/code-geel-oranje-rood).",
      ],
    },
    {
      heading: "Kann man Gewitter vorhersagen?",
      body: [
        "Teilweise. Ob Gewitter möglich sind, weiß man oft ein oder zwei Tage vorher. Ob dein Dorf eines abbekommt, zeigt sich erst kurz davor. Sommerschauer entstehen und verschwinden schnell, und deshalb sind sie auch [auf dem Radar schwer zu verfolgen](/kennis/regenradar).",
        "OpenRegenradar zeigt Regen, keine Blitze. Ein dunkler Fleck auf dem Radar ist ein starker Schauer, aber du siehst ihm nicht an, ob es gewittert.",
      ],
    },
  ],
  questions: [
    {
      question: "Wie viele Sekunden liegen zwischen Blitz und Donner?",
      answer:
        "Etwa drei Sekunden pro Kilometer Entfernung. Bei neun Sekunden ist das Gewitter also etwa drei Kilometer weg.",
    },
    {
      question: "Kann es im Winter gewittern?",
      answer:
        "Ja, aber das passiert seltener. Etwa 95 Prozent der Entladungen fallen in das Sommerhalbjahr.",
    },
  ],
  sources: [
    {
      label: "KNMI: Warnungen vor Gewittern (Niederländisch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/waarschuwingen/onweersbuien",
    },
    {
      label: "KNMI: Infoblatt Gewitter (PDF, Niederländisch)",
      url: "https://cdn.knmi.nl/knmi/pdf/bibliotheek/weerbrochures/FS_Onweer.pdf",
    },
    {
      label: "KNMI: wie Warnungen entstehen (Niederländisch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/knmi-waarschuwingen",
    },
  ],
});
