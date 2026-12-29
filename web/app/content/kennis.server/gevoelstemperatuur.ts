import type { Article } from "./article";

export const gevoelstemperatuur: Article = {
  slug: "gevoelstemperatuur",
  topic: "Meten",
  name: "Gevoelstemperatuur",
  title: "Gevoelstemperatuur bij wind met tabel en uitleg",
  description:
    "Bij 0 °C en 20 km/u wind voelt het als −5. Zoek in de tabel op hoe koud het aanvoelt en lees hoe OpenWeer de waarde ‘Voelt als’ berekent.",
  heading: "Waarom voelt 0 °C soms als −5?",
  answer:
    "Bij 0 °C en een wind van 20 kilometer per uur voelt het buiten als −5 graden. De wind voert het warme laagje lucht langs je huid af. Daardoor verlies je sneller warmte. De gevoelstemperatuur vertelt je bij welke temperatuur je zonder wind even snel zou afkoelen.",
  sections: [
    {
      heading: "Hoe lees je de tabel?",
      body: [
        "Zoek bovenaan de luchttemperatuur en links de gemiddelde windsnelheid. Waar de kolom en de rij elkaar kruisen, lees je hoe koud het aanvoelt. Een korte [windstoot](/kennis/windkracht) kan harder zijn dan het gemiddelde.",
        {
          table: {
            caption:
              "Gevoelstemperatuur in graden, afgerond op hele getallen. Bron KNMI.",
            head: ["Wind", "5 °C", "0 °C", "−5 °C"],
            rows: [
              ["10 km/u", "3", "−3", "−9"],
              ["20 km/u", "1", "−5", "−12"],
              ["30 km/u", "0", "−6", "−13"],
              ["45 km/u", "−1", "−8", "−15"],
            ],
          },
        },
        "Stel dat het 5 °C is. In een straat waar de wind met 10 km/u waait, voelt het als 3 graden. Op een open dijk met 30 km/u wind voelt het bij diezelfde temperatuur als 0 graden.",
      ],
    },
    {
      heading: "Hoe rekent het KNMI dit uit?",
      body: [
        "Het KNMI gebruikt in de winter de JAG/TI-formule. Daarin gaan de luchttemperatuur op 1,5 meter hoogte en de gemiddelde windsnelheid op 10 meter hoogte. De formule schat hoeveel warmte een wandelende volwassene verliest.",
        "Zonnewarmte telt niet mee. Loop je in de zon of sta je uit de wind achter een muur, dan kan het dus warmer aanvoelen.",
      ],
    },
    {
      heading: "Waar vind je ‘Voelt als’?",
      body: [
        "[Zoek je plaats op de radar](/?zoek). Bij de actuele metingen staat de temperatuur in grote cijfers. Ernaast zie je bij **Voelt als** hoe warm of koud het aanvoelt.",
        "Bij 10 °C of kouder en een wind van meer dan 1,34 meter per seconde gebruikt OpenWeer de winterformule. Vanaf 26 °C telt ook de luchtvochtigheid mee als die bekend is. Tussen die temperaturen zie je bij beide cijfers dezelfde waarde.",
      ],
    },
  ],
  questions: [
    {
      question: "Kun je de gevoelstemperatuur meten?",
      answer:
        "Een thermometer meet hoe warm de lucht is. De gevoelstemperatuur is een berekening. In de winter heb je daarvoor ook de gemiddelde windsnelheid nodig.",
    },
    {
      question: "Vriest het als het aanvoelt als −1 graad?",
      answer:
        "Dat hoeft niet. Bij 5 °C en 45 km/u wind voelt het als −1 graad. De lucht blijft 5 °C. Uit de gevoelstemperatuur kun je ook niet afleiden of het wegdek bevroren is.",
    },
    {
      question: "Wanneer waarschuwt het KNMI voor kou?",
      answer:
        "Bij een gevoelstemperatuur van −15 graden of lager kan het KNMI een waarschuwing geven. Of er een waarschuwing komt en welke kleur die krijgt, hangt af van de verwachte gevolgen.",
    },
  ],
  sources: [
    {
      label: "KNMI over gevoelstemperatuur in de winter",
      url: "https://www.knmi.nl/kennis-en-datacentrum/achtergrond/gevoelstemperatuur-in-de-winter",
    },
    {
      label: "KNMI, formule en volledige tabel (pdf)",
      url: "https://cdn.knmi.nl/system/ckeditor_assets/attachments/65/gevoelstemperatuur.pdf",
    },
    {
      label: "KNMI over waarschuwingen voor kou",
      url: "https://www.knmi.nl/kennis-en-datacentrum/waarschuwingen/kou",
    },
    {
      label: "Zo berekent OpenWeer ‘Voelt als’ in de broncode",
      url: "https://github.com/robertkeus/openweer/blob/main/api/src/openweer/api/routes/weather.py",
    },
  ],
  related: ["windkracht", "code-geel-oranje-rood", "ijzel"],
  published: "2026-12-29",
  updated: "2026-12-29",
};
