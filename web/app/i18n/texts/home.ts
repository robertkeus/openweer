/** The radar page: what the answer's spot says, the guide and the AI app block. */

import type { Lang, Texts } from "../languages";
import type { Site } from "../site";

type Lines = readonly [string, string];

interface HomeTexts {
  title: string;
  description: string;
  /** "Nu, dinsdag 20 juli 14:20" */
  nowAt: (day: string, time: string) => string;
  unknown: { headline: Lines; detail: string };
  loading: { title: string; status: string };
  outage: {
    since: (time: string) => string;
    noImage: string;
    headline: Lines;
    detail: string;
    retry: string;
    toDays: string;
  };
  first: {
    headline: Lines;
    detail: string;
    locating: string;
    useLocation: string;
  };
  hint: string;
  comingDays: string;
  map: string;
  choosePlace: string;
  guide: {
    title: string;
    app: (platform: string) => string;
    intro: string;
    howTitle: string;
    how: string;
    bars: string;
    reliable: string;
    location: string;
  };
  mcp: {
    aside: string;
    headline: Lines;
    text: string;
    how: string;
    copy: string;
    copied: string;
  };
}

const nl: HomeTexts = {
  title: "Gratis regenradar zonder reclame voor Nederland | OpenWeer",
  description:
    "Bekijk de KNMI-regenradar zonder reclame of account. Kies je plaats en zie per vijf minuten hoe hard het er de komende twee uur kan regenen.",
  nowAt: (day, time) => `Nu, ${day} ${time}`,
  unknown: {
    headline: ["Hier nog", "onbekend."],
    detail:
      "Voor deze plek kijkt de kaart twee uur vooruit. De verwachting per uur staat onder de kaart.",
  },
  loading: {
    title: "Regenradar: tot hoe laat blijft het droog?",
    status: "Voorspelling laden",
  },
  outage: {
    since: (time) => `Geen nieuw radarbeeld sinds ${time}`,
    noImage: "Geen radarbeeld",
    headline: ["De radar", "ligt stil."],
    detail:
      "Er komen even geen nieuwe beelden binnen. We proberen het elke minuut opnieuw. De verwachting voor de komende dagen werkt nog wel.",
    retry: "Nu opnieuw proberen",
    toDays: "Bekijk de komende dagen",
  },
  first: {
    headline: ["Waar is", "het droog?"],
    detail:
      "Kies je plek, dan zeggen we tot hoe laat. We gebruiken je locatie alleen om het weer op te halen.",
    locating: "Locatie zoeken",
    useLocation: "Gebruik mijn locatie",
  },
  hint: "Kies een plek om de regen per vijf minuten te zien.",
  comingDays: "Komende dagen",
  map: "Kaart",
  choosePlace: "Kies een plek",
  guide: {
    title: "Regenradar zonder reclame.",
    app: (platform) => `OpenWeer voor ${platform}`,
    intro:
      "OpenWeer laat je gratis de regenradar van het KNMI bekijken, zonder account of app. Kies je plaats en je ziet per vijf minuten hoe hard het er de komende twee uur kan regenen.",
    howTitle: "Hoe lees je de grafiek?",
    how: "Links van ‘Nu’ zie je wat de radar heeft gemeten. Rechts staat de verwachting. Hoe verder je vooruitkijkt, hoe onzekerder die wordt.",
    bars: "De hoogte van een balk geeft aan hoe hard het regent, in millimeters per uur. Regent het vijf minuten lang met 6 mm/u, dan valt er in die tijd 0,5 mm.",
    reliable: "Hoe betrouwbaar is de regenradar?",
    location: "Wat doet OpenWeer met je locatie?",
  },
  mcp: {
    aside: "Gratis, zonder account",
    headline: ["Het weer in", "je AI-app."],
    text: "Koppel OpenWeer aan Claude of een andere AI-app die MCP ondersteunt. Die kijkt dan zelf op de regenradar en in de verwachting, voor elke plek in Nederland, België, Duitsland en het Verenigd Koninkrijk.",
    how: "Zo koppel je het",
    copy: "Kopieer",
    copied: "Gekopieerd",
  },
};

const en: HomeTexts = {
  title: "Live rain radar for the UK and Netherlands | OpenRainRadar",
  description:
    "Live rain radar for the UK, the Netherlands, Belgium and Germany, without ads. See in five-minute steps how hard it may rain in the next two hours.",
  nowAt: (day, time) => `Now, ${day} ${time}`,
  unknown: {
    headline: ["Not known", "here yet."],
    detail:
      "For this place the map looks two hours ahead. The forecast by the hour is below the map.",
  },
  loading: {
    title: "Rain radar: how long will it stay dry?",
    status: "Loading the forecast",
  },
  outage: {
    since: (time) => `No new radar image since ${time}`,
    noImage: "No radar image",
    headline: ["The radar", "is down."],
    detail:
      "No new images are coming in right now. We try again every minute. The forecast for the coming days still works.",
    retry: "Try again now",
    toDays: "See the coming days",
  },
  first: {
    headline: ["Where is", "it dry?"],
    detail:
      "Choose your place and we’ll tell you until when. We only use your location to get the weather.",
    locating: "Finding place",
    useLocation: "Use my location",
  },
  hint: "Choose a place to see the rain in five-minute steps.",
  comingDays: "Coming days",
  map: "Map",
  choosePlace: "Choose a place",
  guide: {
    title: "Rain radar without ads.",
    app: (platform) => `OpenRainRadar for ${platform}`,
    intro:
      "OpenRainRadar shows you for free where it is raining, without an account or an app. In the UK the radar images come from the Met Office, in the Netherlands and Belgium from the Dutch weather service KNMI, and in Germany mostly from the German one, DWD. Choose your place and see in five-minute steps how hard it may rain over the next two hours.",
    howTitle: "How do you read the chart?",
    how: "Left of ‘Now’ is what the radar has measured. On the right is the forecast. The further ahead you look, the less certain it gets.",
    bars: "The height of a bar shows how hard it rains, in millimetres per hour. If it rains at 6 mm/h for five minutes, 0.5 mm falls in that time.",
    reliable: "How reliable is the rain radar?",
    location: "What does OpenRainRadar do with your location?",
  },
  mcp: {
    aside: "Free, no account",
    headline: ["The weather in", "your AI app."],
    text: "Connect OpenRainRadar to Claude or another AI app that supports MCP. It can then check the rain radar and the forecast itself, for any place in the UK, the Netherlands, Belgium and Germany.",
    how: "How to connect it",
    copy: "Copy",
    copied: "Copied",
  },
};

const fr: HomeTexts = {
  title: "Radar pluie Belgique, gratuit et sans pub | OpenWeer",
  description:
    "Consultez le radar de pluie en Belgique, sans publicité ni compte. Choisissez votre commune et voyez par cinq minutes s’il va pleuvoir dans les deux heures.",
  nowAt: (day, time) => `Maintenant, ${day} ${time}`,
  unknown: {
    headline: ["Pas encore", "connu ici."],
    detail:
      "Pour ce lieu, la carte va jusqu’à deux heures. Les prévisions heure par heure se trouvent sous la carte.",
  },
  loading: {
    title: "Radar de pluie : jusqu’à quelle heure fera-t-il sec ?",
    status: "Chargement des prévisions",
  },
  outage: {
    since: (time) => `Pas de nouvelle image radar depuis ${time}`,
    noImage: "Pas d’image radar",
    headline: ["Le radar est", "à l’arrêt."],
    detail:
      "Aucune nouvelle image n’arrive pour l’instant. Nous réessayons chaque minute. Les prévisions des prochains jours fonctionnent toujours.",
    retry: "Réessayer maintenant",
    toDays: "Voir les prochains jours",
  },
  first: {
    headline: ["Où fait-il", "sec ?"],
    detail:
      "Choisissez votre lieu et nous vous dirons jusqu’à quelle heure. Votre position sert uniquement à récupérer la météo.",
    locating: "Recherche du lieu",
    useLocation: "Utiliser ma position",
  },
  hint: "Choisissez un lieu pour voir la pluie par cinq minutes.",
  comingDays: "Prochains jours",
  map: "Carte",
  choosePlace: "Choisir un lieu",
  guide: {
    title: "Un radar de pluie sans publicité.",
    app: (platform) => `OpenWeer pour ${platform}`,
    intro:
      "OpenWeer vous montre gratuitement le radar de pluie du KNMI, l’institut météo néerlandais, sans compte ni application. Choisissez votre lieu et voyez par cinq minutes à quel point il pourrait pleuvoir dans les deux heures.",
    howTitle: "Comment lire le graphique ?",
    how: "À gauche de « Maintenant » se trouve ce que le radar a mesuré. À droite, la prévision. Plus vous regardez loin, plus elle est incertaine.",
    bars: "La hauteur d’une barre indique l’intensité de la pluie, en millimètres par heure. S’il pleut pendant cinq minutes à 6 mm/h, il tombe 0,5 mm pendant ce temps.",
    reliable: "Le radar de pluie est-il fiable ?",
    location: "Que fait OpenWeer de votre position ?",
  },
  mcp: {
    aside: "Gratuit, sans compte",
    headline: ["La météo dans", "votre app d’IA."],
    text: "Reliez OpenWeer à Claude ou à une autre application d’IA compatible avec MCP. Elle consulte alors elle-même le radar de pluie et les prévisions, pour tout lieu en Belgique, aux Pays-Bas, en Allemagne et au Royaume-Uni.",
    how: "Comment la relier",
    copy: "Copier",
    copied: "Copié",
  },
};

const de: HomeTexts = {
  title: "Regenradar Deutschland, ohne Werbung | OpenRegenradar",
  description:
    "Regenradar für Deutschland, ohne Werbung und Konto. Wähle deinen Ort und sieh in Schritten von fünf Minuten, wie stark es in den nächsten zwei Stunden regnet.",
  nowAt: (day, time) => `Jetzt, ${day} ${time}`,
  unknown: {
    headline: ["Hier noch", "unbekannt."],
    detail:
      "Für diesen Ort schaut die Karte zwei Stunden voraus. Die Vorhersage pro Stunde steht unter der Karte.",
  },
  loading: {
    title: "Regenradar: Bis wann bleibt es trocken?",
    status: "Vorhersage wird geladen",
  },
  outage: {
    since: (time) => `Kein neues Radarbild seit ${time}`,
    noImage: "Kein Radarbild",
    headline: ["Das Radar", "steht still."],
    detail:
      "Gerade kommen keine neuen Bilder an. Wir versuchen es jede Minute erneut. Die Vorhersage für die nächsten Tage funktioniert weiterhin.",
    retry: "Jetzt erneut versuchen",
    toDays: "Nächste Tage ansehen",
  },
  first: {
    headline: ["Wo ist es", "trocken?"],
    detail:
      "Wähle deinen Ort, dann sagen wir dir, bis wann. Deinen Standort nutzen wir nur, um das Wetter abzurufen.",
    locating: "Ort wird gesucht",
    useLocation: "Standort nutzen",
  },
  hint: "Wähle einen Ort, um den Regen in Schritten von fünf Minuten zu sehen.",
  comingDays: "Nächste Tage",
  map: "Karte",
  choosePlace: "Ort wählen",
  guide: {
    title: "Regenradar ohne Werbung.",
    app: (platform) => `OpenRegenradar für ${platform}`,
    intro:
      "Mit OpenRegenradar siehst du kostenlos, wo es in Deutschland regnet, ohne Konto und ohne App. Die Radarbilder kommen vom Deutschen Wetterdienst (DWD) und ganz im Westen vom niederländischen Wetterdienst KNMI. Wähle deinen Ort und sieh in Schritten von fünf Minuten, wie stark es dort in den nächsten zwei Stunden regnen kann.",
    howTitle: "Wie liest du das Diagramm?",
    how: "Links von „Jetzt“ siehst du, was das Radar gemessen hat. Rechts steht die Vorhersage. Je weiter du vorausschaust, desto unsicherer wird sie.",
    bars: "Die Höhe eines Balkens zeigt, wie stark es regnet, in Millimetern pro Stunde. Regnet es fünf Minuten lang mit 6 mm/h, fallen in dieser Zeit 0,5 mm.",
    reliable: "Wie zuverlässig ist das Regenradar?",
    location: "Was macht OpenRegenradar mit deinem Standort?",
  },
  mcp: {
    aside: "Kostenlos, ohne Konto",
    headline: ["Das Wetter in", "deiner KI-App."],
    text: "Verbinde OpenRegenradar mit Claude oder einer anderen KI-App, die MCP unterstützt. Sie schaut dann selbst aufs Regenradar und in die Vorhersage, für jeden Ort in Deutschland, den Niederlanden, Belgien und Großbritannien.",
    how: "So verbindest du es",
    copy: "Kopieren",
    copied: "Kopiert",
  },
};

export const homeTexts: Texts<HomeTexts> = { nl, en, fr, de };

type Intro = Pick<HomeTexts, "title" | "description"> & { intro: string };

/** What the radar page of openweer.be says differently in Dutch. */
const belgium: Intro = {
  title: "Gratis regenradar zonder reclame voor België | OpenWeer",
  description:
    "Bekijk de regenradar voor België zonder reclame of account. Kies je gemeente en zie per vijf minuten hoe hard het er de komende twee uur kan regenen.",
  intro:
    "Met OpenWeer zie je gratis waar het regent in België, zonder account of app. De radarbeelden komen van het KNMI, het Nederlandse weerinstituut. Kies je gemeente en je ziet per vijf minuten hoe hard het er de komende twee uur kan regenen.",
};

/** How the radar page introduces itself, on this site and in this language. */
export function introOf(lang: Lang, site: Site = "nl"): Intro {
  if (lang === "nl" && site === "be") return belgium;
  const { title, description, guide } = homeTexts[lang];
  return { title, description, intro: guide.intro };
}
