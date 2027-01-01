import { translated } from "../article";
import { nl } from "./nl";

export const de = translated(nl, {
  name: "Gefühlte Temperatur",
  title: "Gefühlte Temperatur bei Wind: Tabelle und Erklärung",
  description:
    "Bei 0 °C und 20 km/h Wind fühlt es sich an wie −5. In der Tabelle steht, wie kalt es sich anfühlt. Lies auch, wie OpenRegenradar den Wert „Gefühlt“ berechnet.",
  heading: "Warum fühlen sich 0 °C manchmal wie −5 an?",
  answer:
    "Bei 0 °C und einem Wind von 20 Kilometern pro Stunde fühlt es sich draußen an wie −5 Grad. Der Wind trägt die dünne warme Luftschicht an deiner Haut weg. Dadurch verlierst du schneller Wärme. Die gefühlte Temperatur sagt dir, bei welcher Temperatur du ohne Wind genauso schnell auskühlen würdest.",
  sections: [
    {
      heading: "Wie liest du die Tabelle?",
      body: [
        "Such oben die Lufttemperatur und links die mittlere Windgeschwindigkeit. Wo sich Spalte und Zeile treffen, steht, wie kalt es sich anfühlt. Eine kurze [Böe](/kennis/windkracht) kann stärker sein als der Durchschnitt.",
        {
          table: {
            caption:
              "Gefühlte Temperatur in Grad, auf ganze Zahlen gerundet. Quelle: KNMI.",
            head: ["Wind", "5 °C", "0 °C", "−5 °C"],
            rows: [
              ["10 km/h", "3", "−3", "−9"],
              ["20 km/h", "1", "−5", "−12"],
              ["30 km/h", "0", "−6", "−13"],
              ["45 km/h", "−1", "−8", "−15"],
            ],
          },
        },
        "Angenommen, es sind 5 °C. In einer Straße mit 10 km/h Wind fühlt sich das an wie 3 Grad. Auf einem offenen Deich mit 30 km/h Wind fühlt sich dieselbe Temperatur an wie 0 Grad.",
      ],
    },
    {
      heading: "Wie rechnet das KNMI das aus?",
      body: [
        "Der niederländische Wetterdienst KNMI nutzt im Winter die JAG/TI-Formel. Sie rechnet mit der Lufttemperatur in 1,5 Metern Höhe und der mittleren Windgeschwindigkeit in 10 Metern Höhe. Die Formel schätzt, wie viel Wärme ein gehender Erwachsener verliert.",
        "Sonnenwärme zählt nicht mit. Gehst du in der Sonne oder stehst du windgeschützt hinter einer Mauer, kann es sich also wärmer anfühlen.",
      ],
    },
    {
      heading: "Wo findest du „Gefühlt“?",
      body: [
        "[Such deinen Ort auf dem Radar](/?zoek). Bei den aktuellen Messwerten steht die Temperatur in großen Ziffern. Daneben siehst du bei **Gefühlt**, wie warm oder kalt es sich anfühlt.",
        "Bei 10 °C oder weniger und mehr als 1,34 Metern pro Sekunde Wind nutzt OpenRegenradar die Winterformel. Ab 26 °C zählt auch die Luftfeuchtigkeit mit, wenn sie bekannt ist. Dazwischen zeigen beide Zahlen denselben Wert.",
      ],
    },
  ],
  questions: [
    {
      question: "Kann man die gefühlte Temperatur messen?",
      answer:
        "Ein Thermometer misst, wie warm die Luft ist. Die gefühlte Temperatur wird berechnet. Im Winter braucht man dafür auch die mittlere Windgeschwindigkeit.",
    },
    {
      question: "Friert es, wenn es sich wie −1 Grad anfühlt?",
      answer:
        "Nicht unbedingt. Bei 5 °C und 45 km/h Wind fühlt es sich an wie −1 Grad, aber die Luft bleibt bei 5 °C. Die gefühlte Temperatur sagt auch nichts darüber, ob die Straße gefroren ist.",
    },
    {
      question: "Wann warnt das KNMI vor Kälte?",
      answer:
        "Ab einer gefühlten Temperatur von −15 Grad oder weniger kann das KNMI eine Warnung ausgeben. Ob es eine gibt und in welcher Farbe, hängt von den erwarteten Folgen ab.",
    },
  ],
  sources: [
    {
      label: "KNMI über die gefühlte Temperatur im Winter (Niederländisch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/achtergrond/gevoelstemperatuur-in-de-winter",
    },
    {
      label: "KNMI, Formel und vollständige Tabelle (PDF, Niederländisch)",
      url: "https://cdn.knmi.nl/system/ckeditor_assets/attachments/65/gevoelstemperatuur.pdf",
    },
    {
      label: "KNMI über Kältewarnungen (Niederländisch)",
      url: "https://www.knmi.nl/kennis-en-datacentrum/waarschuwingen/kou",
    },
    {
      label: "So berechnet OpenRegenradar „Gefühlt“, im Quellcode",
      url: "https://github.com/robertkeus/OpenRainRadar/blob/main/api/src/openweer/api/routes/weather.py",
    },
  ],
});
