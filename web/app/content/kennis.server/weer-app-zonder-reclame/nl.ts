import type { Article } from "../article";
import { SOURCE_URLS } from "./sources";

export const nl: Article = {
  slug: "weer-app-zonder-reclame",
  topic: "Apps",
  name: "Weer-apps zonder reclame",
  title: "Weer-app zonder reclame: alternatieven voor Buienradar",
  description:
    "Welke weer-apps zijn gratis en zonder reclame? KNMI, KMI, Yr, Weawow en OpenWeer vergeleken, met wat Buienradar zonder reclame kost en wat wij niet kunnen.",
  heading: "Welke weer-apps hebben geen reclame?",
  answer:
    "In Nederland is de app van het KNMI gratis en zonder reclame, met een radar die twee uur vooruitkijkt. In België heeft het KMI zo’n app. Ook Yr, Weawow en OpenWeer zijn gratis en reclamevrij. Buienradar zelf kan zonder reclame voor € 6,99 per jaar. Let op: OpenWeer maken wij zelf.",
  sections: [
    {
      heading: "Welke apps zijn gratis en zonder reclame?",
      body: [
        "Deze vijf kosten niets en tonen geen reclame:",
        {
          table: {
            caption:
              "Gratis weer-apps zonder reclame. Bekeken op 1 januari 2027.",
            head: ["App", "Voor waar", "Regen vooruit"],
            rows: [
              ["KNMI", "Nederland", "2 uur"],
              ["KMI", "België", "3 uur"],
              ["Yr", "Hele wereld", "90 minuten"],
              ["Weawow", "Hele wereld", "Verschilt per weerbron"],
              [
                "OpenWeer",
                "Nederland, België, Duitsland en het VK (website)",
                "2 uur",
              ],
            ],
          },
        },
        "Het KNMI en het KMI zijn de weerdiensten van Nederland en België. Yr is van de Noorse omroep en weerdienst en schrijft erbij dat er buiten Noorwegen minder gegevens kunnen zijn. Weawow krijgt donaties. OpenWeer maken wij zelf, met open broncode.",
      ],
    },
    {
      heading: "Wat kost Buienradar zonder reclame?",
      body: [
        "Ben je tevreden over je app en stoort alleen de reclame? Dan kun je die vaak afkopen:",
        {
          table: {
            caption:
              "Prijs zonder reclame volgens de App Store en Weerplaza, op 1 januari 2027.",
            head: ["App of site", "Prijs"],
            rows: [
              ["Buienradar", "€ 6,99 per jaar"],
              ["Buienalarm", "vanaf € 1,99"],
              ["Weerplaza (alleen de website)", "€ 3,49 per jaar"],
              ["WetterOnline (Duitsland)", "€ 9,99 per jaar"],
              ["Met Office (Verenigd Koninkrijk)", "£ 7,99 per jaar"],
            ],
          },
        },
        "De Duitse app WarnWetter heeft geen reclame. De waarschuwingen zijn gratis. De regenradar zit in de volledige versie, die je één keer betaalt: € 2,49.",
      ],
    },
    {
      heading: "Welke app past bij jou?",
      body: [
        {
          list: [
            "**Je wilt ook officiële waarschuwingen:** neem de app van het KNMI of het KMI. Die weerdiensten geven ze zelf uit.",
            "**Je reist veel:** neem Yr of Weawow. Die werken overal.",
            "**Je wilt snel weten tot wanneer het droog blijft,** ook over de grens: probeer de [regenradar van OpenWeer](/).",
            "**Je wilt zo veel mogelijk kaarten:** blijf bij Buienradar en koop de reclame af. Die app kijkt tot 48 uur vooruit en heeft ook kaarten voor onweer, sneeuw en pollen.",
          ],
        },
      ],
    },
    {
      heading: "Wat kan OpenWeer niet?",
      body: [
        "Wij maken een van de apps op deze pagina. Dit kunnen andere beter:",
        {
          list: [
            "**Waarschuwen voor gevaarlijk weer.** Dat doen we niet. Volg daarvoor [code geel, oranje en rood](/kennis/code-geel-oranje-rood).",
            "**Onweer laten zien.** Je ziet bij ons regen, geen bliksem.",
            "**Ver vooruitkijken.** Wij stoppen bij acht dagen. Het KNMI en het KMI tonen er veertien.",
            "**Zich bewezen hebben.** OpenWeer is jong en heeft nog maar een paar beoordelingen.",
          ],
        },
      ],
    },
    {
      heading: "Betekent geen reclame ook geen tracking?",
      body: [
        "Nee. Een app zonder reclame kan toch gegevens verzamelen. In Google Play vult elke maker dat zelf in:",
        {
          list: [
            "**Weawow** verzamelt en deelt niets.",
            "**KNMI** deelt niets met anderen, maar kan wel gegevens verzamelen.",
            "**KMI en Yr** kunnen sommige gegevens met anderen delen.",
            "**OpenWeer** heeft geen statistieken of volgsoftware. Zoek je een plaats, dan gaat wat je typt naar de zoekdienst van OpenStreetMap. Meer staat in onze [privacyverklaring](/privacy).",
          ],
        },
      ],
    },
    {
      heading: "Hoe hebben we vergeleken?",
      body: [
        "We lazen op 1 januari 2027 de pagina’s van de makers, de App Store en Google Play. Een app staat bij “zonder reclame” als Google Play geen reclame meldt. We hebben niet gemeten welke app het weer het best voorspelt. Prijzen kunnen veranderen en per land verschillen.",
      ],
    },
  ],
  questions: [
    {
      question: "Kijkt de radar in de KNMI-app vooruit?",
      answer:
        "Ja, sinds 20 mei 2026. Je ziet de regen van de afgelopen twee uur en de verwachting voor de komende twee uur. Daarvoor mocht het KNMI alleen laten zien wat er al gevallen was.",
    },
    {
      question: "Is een gratis app minder nauwkeurig dan Buienradar?",
      answer:
        "Dat hebben we niet gemeten. De meeste Nederlandse regenradars beginnen met dezelfde metingen van het KNMI. Elke voorspelling wordt na een halfuur snel onzekerder, ook die van ons.",
    },
    {
      question: "Kan ik een regenradar zonder app gebruiken?",
      answer:
        "Ja. De regenradar van OpenWeer werkt in je browser, zonder reclame, account of cookies. Ook het KMI heeft een radar op zijn website.",
    },
  ],
  sources: [
    { label: "KNMI: uitleg over de KNMI-app", url: SOURCE_URLS.knmi },
    { label: "KMI: de weer-app van het KMI", url: SOURCE_URLS.kmi },
    { label: "Google Play: Yr", url: SOURCE_URLS.yr },
    { label: "Google Play: Weawow", url: SOURCE_URLS.weawow },
    { label: "App Store: Buienradar", url: SOURCE_URLS.buienradar },
    { label: "App Store: Buienalarm", url: SOURCE_URLS.buienalarm },
    { label: "Weerplaza: abonneren", url: SOURCE_URLS.weerplaza },
    {
      label: "App Store: WetterOnline (Duits)",
      url: SOURCE_URLS.wetteronline,
    },
    { label: "App Store: Met Office (Engels)", url: SOURCE_URLS.metOffice },
    { label: "App Store: WarnWetter (Duits)", url: SOURCE_URLS.warnwetter },
  ],
  related: ["regenradar", "code-geel-oranje-rood"],
  published: "2027-01-01",
  updated: "2027-01-01",
};
