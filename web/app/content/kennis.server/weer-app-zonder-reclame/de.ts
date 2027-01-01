import { translated } from "../article";
import { nl } from "./nl";
import { SOURCE_URLS } from "./sources";

export const de = translated(nl, {
  name: "Wetter-Apps ohne Werbung",
  title: "Wetter-App ohne Werbung: kostenlose Apps im Vergleich",
  description:
    "Welche Wetter-Apps sind kostenlos und ohne Werbung? Yr, Weawow, KNMI, KMI und OpenWeer im Vergleich, dazu Preise für werbefreie Apps und unsere Schwächen.",
  heading: "Welche Wetter-Apps haben keine Werbung?",
  answer:
    "Yr und Weawow sind kostenlos, ohne Werbung und funktionieren weltweit. OpenWeer zeigt Regen in Deutschland, den Niederlanden, Belgien und Großbritannien. WarnWetter vom Deutschen Wetterdienst ist auch werbefrei, das Regenradar kostet dort aber einmalig 2,49 €. WetterOnline ohne Werbung kostet 9,99 € im Jahr. Wichtig: OpenWeer machen wir selbst.",
  sections: [
    {
      heading: "Welche Apps sind kostenlos und ohne Werbung?",
      body: [
        "Diese fünf kosten nichts und zeigen keine Werbung:",
        {
          table: {
            caption:
              "Kostenlose Wetter-Apps ohne Werbung. Geprüft am 1. Januar 2027.",
            head: ["App", "Für wo", "Regen voraus"],
            rows: [
              ["KNMI", "Niederlande", "2 Stunden"],
              ["KMI", "Belgien", "3 Stunden"],
              ["Yr", "Weltweit", "90 Minuten"],
              ["Weawow", "Weltweit", "Je nach Wetterquelle"],
              [
                "OpenWeer",
                "Niederlande, Belgien, Deutschland und Großbritannien (Website)",
                "2 Stunden",
              ],
            ],
          },
        },
        "KNMI und KMI sind die Wetterdienste der Niederlande und Belgiens. Yr kommt vom norwegischen Rundfunk und Wetterdienst und schreibt dazu, dass es außerhalb Norwegens weniger Daten geben kann. Weawow bekommt Spenden. OpenWeer machen wir selbst, mit offenem Quellcode.",
      ],
    },
    {
      heading: "Was kostet es, die Werbung loszuwerden?",
      body: [
        "Bist du mit deiner App zufrieden und stört nur die Werbung? Oft kannst du sie gegen Geld abschalten:",
        {
          table: {
            caption:
              "Preis ohne Werbung laut App Store und Weerplaza, am 1. Januar 2027.",
            head: ["App oder Website", "Preis"],
            rows: [
              ["Buienradar (Niederlande)", "6,99 € im Jahr"],
              ["Buienalarm (Niederlande)", "ab 1,99 €"],
              ["Weerplaza (Niederlande, nur die Website)", "3,49 € im Jahr"],
              ["WetterOnline (Deutschland)", "9,99 € im Jahr"],
              ["Met Office (Großbritannien)", "7,99 £ im Jahr"],
            ],
          },
        },
        "WarnWetter vom Deutschen Wetterdienst hat keine Werbung. Die Warnungen sind kostenlos. Das Regenradar gehört zur Vollversion, die du einmal bezahlst: 2,49 €.",
      ],
    },
    {
      heading: "Welche App passt zu dir?",
      body: [
        {
          list: [
            "**Du willst auch amtliche Warnungen:** Nimm in Deutschland WarnWetter, in den Niederlanden die App des KNMI und in Belgien die des KMI. Diese Wetterdienste geben die Warnungen selbst heraus.",
            "**Du reist viel:** Nimm Yr oder Weawow. Sie funktionieren überall.",
            "**Du willst schnell wissen, bis wann es trocken bleibt,** auch jenseits der Grenze: Probier das [Radar von OpenRegenradar](/).",
            "**Du willst möglichst viele Karten:** Nimm in den Niederlanden Buienradar und bezahl für die werbefreie Version. Die App schaut bis zu 48 Stunden voraus und hat auch Karten für Gewitter, Schnee und Pollen.",
          ],
        },
      ],
    },
    {
      heading: "Was kann OpenWeer nicht?",
      body: [
        "Wir machen eine der Apps auf dieser Seite. Das können andere besser:",
        {
          list: [
            "**Vor gefährlichem Wetter warnen.** Das tun wir nicht. In den Niederlanden gelten dafür [Code Gelb, Orange und Rot](/kennis/code-geel-oranje-rood).",
            "**Gewitter zeigen.** Bei uns siehst du Regen, keine Blitze.",
            "**Weit vorausschauen.** Wir hören nach acht Tagen auf. KNMI und KMI zeigen vierzehn.",
            "**Sich bewährt haben.** OpenWeer ist jung und hat erst wenige Bewertungen.",
          ],
        },
      ],
    },
    {
      heading: "Heißt keine Werbung auch kein Tracking?",
      body: [
        "Nein. Auch eine App ohne Werbung kann Daten sammeln. In Google Play gibt das jeder Anbieter selbst an:",
        {
          list: [
            "**Weawow** sammelt und teilt nichts.",
            "**KNMI** teilt nichts mit anderen, kann aber Daten sammeln.",
            "**KMI und Yr** können manche Daten mit anderen teilen.",
            "**OpenWeer** hat keine Statistik und keine Tracking-Software. Suchst du einen Ort, geht deine Eingabe an den Suchdienst von OpenStreetMap. Mehr steht in unserer [Datenschutzerklärung](/privacy).",
          ],
        },
      ],
    },
    {
      heading: "Wie haben wir verglichen?",
      body: [
        "Wir haben am 1. Januar 2027 die Seiten der Anbieter, den App Store und Google Play gelesen. Als „ohne Werbung“ gilt eine App, wenn Google Play keine Werbung nennt. Welche App das Wetter am besten vorhersagt, haben wir nicht gemessen. Preise können sich ändern und je nach Land abweichen.",
      ],
    },
  ],
  questions: [
    {
      question: "Schaut das Radar in der KNMI-App voraus?",
      answer:
        "Ja, seit dem 20. Mai 2026. Du siehst den Regen der letzten zwei Stunden und die Vorhersage für die nächsten zwei. Vorher durfte das KNMI nur zeigen, was schon gefallen war.",
    },
    {
      question: "Ist eine kostenlose App ungenauer als Buienradar?",
      answer:
        "Das haben wir nicht gemessen. Die meisten niederländischen Regenradare beginnen mit denselben Messungen des KNMI. Jede Vorhersage wird nach einer halben Stunde schnell unsicherer, auch unsere.",
    },
    {
      question: "Kann ich ein Regenradar ohne App nutzen?",
      answer:
        "Ja. OpenRegenradar läuft im Browser, ohne Werbung, Konto oder Cookies. Auch das belgische KMI hat ein Radar auf seiner Website.",
    },
  ],
  sources: [
    {
      label: "KNMI: über die KNMI-App (Niederländisch)",
      url: SOURCE_URLS.knmi,
    },
    { label: "KMI: die Wetter-App (Niederländisch)", url: SOURCE_URLS.kmi },
    { label: "Google Play: Yr", url: SOURCE_URLS.yr },
    { label: "Google Play: Weawow", url: SOURCE_URLS.weawow },
    {
      label: "App Store: Buienradar (Niederländisch)",
      url: SOURCE_URLS.buienradar,
    },
    {
      label: "App Store: Buienalarm (Niederländisch)",
      url: SOURCE_URLS.buienalarm,
    },
    {
      label: "Weerplaza: Abonnement (Niederländisch)",
      url: SOURCE_URLS.weerplaza,
    },
    { label: "App Store: WetterOnline", url: SOURCE_URLS.wetteronline },
    { label: "App Store: Met Office (Englisch)", url: SOURCE_URLS.metOffice },
    { label: "App Store: WarnWetter", url: SOURCE_URLS.warnwetter },
  ],
});
