import type { Article } from "./article";

export const codeGeelOranjeRood: Article = {
  slug: "code-geel-oranje-rood",
  topic: "Gevaarlijk weer",
  name: "Code geel, oranje en rood",
  title: "Code geel, oranje en rood: wat betekenen ze?",
  description:
    "Wat betekent code geel, oranje of rood van het KNMI? Bij welke wind, regen, hitte, mist of sneeuw de codes gelden, wie ze bepaalt en wat jij dan moet doen.",
  heading: "Wat betekenen code geel, oranje en rood?",
  answer:
    "Met kleurcodes waarschuwt het KNMI voor gevaarlijk weer. Code geel betekent: er is kans op gevaarlijk weer, wees alert. Code oranje betekent: de kans is groot en de gevolgen zijn groot, wees voorbereid. Code rood is het weeralarm: het weer kan de samenleving ontwrichten, dus onderneem actie en volg de instructies.",
  sections: [
    {
      heading: "Bij welk weer geldt welke code?",
      body: [
        "Het KNMI gebruikt richtlijnen. Dit zijn de belangrijkste:",
        {
          table: {
            caption:
              "Richtlijnen van het KNMI per soort weer. Oranje en rood hebben dezelfde grenzen; de verwachte gevolgen bepalen welke van de twee het wordt.",
            head: ["Weer", "Code geel", "Code oranje of rood"],
            rows: [
              [
                "Windstoten",
                "vanaf 75 km/u",
                "vanaf 100 km/u (in de winter aan de kust 120)",
              ],
              ["Regen", "50 mm in 24 uur", "meer dan 75 mm in 24 uur"],
              [
                "Onweer",
                "windstoten vanaf 60 km/u of 30 mm in een uur",
                "windstoten vanaf 75 km/u of 50 mm in een uur",
              ],
              [
                "Sneeuw",
                "tot 5 cm in 6 uur",
                "vanaf 5 cm in 6 uur of 3 cm in een uur",
              ],
              ["Mist", "zicht onder 200 meter", "zicht onder 10 meter"],
              [
                "Hitte",
                "Nationaal Hitteplan actief of één dag 35 °C",
                "drie dagen 34 °C, twee dagen 36 °C of één dag 38 °C",
              ],
              [
                "Kou",
                "gevoelstemperatuur van −15 °C",
                "gevoelstemperatuur van −20 °C",
              ],
            ],
          },
        },
        "In de winter ligt de grens voor code geel aan de kust hoger: windstoten vanaf 90 kilometer per uur. Daar zijn mensen en gebouwen meer wind gewend.",
      ],
    },
    {
      heading: "Wat is het verschil tussen code oranje en code rood?",
      body: [
        "Niet het weer zelf, maar de gevolgen. Dezelfde storm heeft op een drukke maandagochtend meer gevolgen dan op zondagnacht. Bij [ijzel](/kennis/ijzel) tijdens de spits kan het hele land vastlopen.",
        "Het KNMI overlegt daarom eerst met het Weer Impact Team over de gevolgen. Op 26 en 27 juni 2026 gold voor het eerst code rood voor [hitte](/kennis/hittegolf).",
      ],
    },
    {
      heading: "Voor welk gebied en hoe ver vooruit?",
      body: [
        "Het KNMI waarschuwt tot 48 uur vooruit. Sinds november 2026 hoeft een waarschuwing niet meer voor een hele provincie te gelden. Het gebied volgt nu het weer. Daardoor krijgen minder mensen een waarschuwing die voor hen niet nodig is.",
      ],
    },
    {
      heading: "Wat doe je bij elke code?",
      body: [
        {
          list: [
            "**Code geel:** wees alert. Kijk voor je weggaat hoe het onderweg is, vooral op de fiets of met een aanhanger.",
            "**Code oranje:** wees voorbereid. Pas je plannen aan en zet losse spullen in de tuin vast.",
            "**Code rood:** onderneem actie. Ga niet de weg op als het niet hoeft en volg de instructies van de overheid en hulpdiensten.",
          ],
        },
      ],
    },
    {
      heading: "Waar vind je de actuele waarschuwingen?",
      body: [
        "Bij het KNMI zelf, op knmi.nl. OpenWeer toont de regenradar en de verwachting, maar geen waarschuwingen. Gebruik OpenWeer dus niet om te bepalen of er een code geldt.",
      ],
    },
  ],
  questions: [
    {
      question: "Moet je bij code rood thuisblijven?",
      answer:
        "Een code rood is een waarschuwing, geen verbod. Het dringende advies is om niet de weg op te gaan als het niet hoeft. De overheid of de veiligheidsregio kan wel aparte maatregelen nemen, en die gelden dan wel.",
    },
    {
      question: "Moet je bij code oranje of rood naar je werk?",
      answer:
        "De kleurcode regelt dat niet. Overleg met je werkgever en kijk wat er in je cao of contract staat over werken bij gevaarlijk weer.",
    },
    {
      question: "Bestaat er ook code groen?",
      answer:
        "Ja. Code groen betekent dat er geen waarschuwing geldt. Het kan dan nog steeds regenen of waaien, maar niet zo dat het gevaarlijk wordt voor veel mensen.",
    },
  ],
  sources: [
    {
      label: "KNMI: hoe waarschuwingen tot stand komen",
      url: "https://www.knmi.nl/kennis-en-datacentrum/uitleg/knmi-waarschuwingen",
    },
    {
      label: "KNMI: waarschuwingen voor windstoten",
      url: "https://www.knmi.nl/kennis-en-datacentrum/waarschuwingen/windstoten",
    },
    {
      label: "KNMI: zomer 2026",
      url: "https://www.knmi.nl/over-het-knmi/nieuws/zomer-2026",
    },
  ],
  related: ["windkracht", "ijzel", "onweer"],
  published: "2026-12-29",
  updated: "2026-12-29",
};
