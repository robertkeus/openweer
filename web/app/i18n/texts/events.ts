/** The list of events and the page of one event. */

import type { EventHistory, WeatherEvent } from "~/lib/api";
import type { Country } from "~/lib/locations";
import type { Texts } from "../languages";

type Source = EventHistory["source"];

interface EventsTexts {
  /** The list starts with the events of one country: the site's own. */
  title: (country: Country) => string;
  description: (country: Country) => string;
  heading: readonly [string, string];
  intro: (country: Country) => string;
  show: string;
  filters: { all: string; festivals: string; sport: string; holidays: string };
  empty: string;
  credit: string;
  /** The first day of "19 – 21 juni". */
  firstDay: (day: number) => string;
  /** Two dates without the year, for lists. */
  range: (start: string, end: string) => string;
  ongoing: string;
  alsoOngoing: string;
  tomorrow: string;
  inDays: (days: number) => string;
  highs: (low: string, high: string) => string;
  missing: string;
  kind: Record<WeatherEvent["kind"], string>;
  pageTitle: (name: string) => string;
  shortTitle: (name: string) => string;
  pageDescription: (
    name: string,
    dates: string,
    place: string | null,
    rest: string,
  ) => string;
  shortDescription: (name: string, dates: string, rest: string) => string;
  withHistory: string;
  withoutHistory: string;
  forecast: string;
  tooEarly: { before: string; after: string };
  past: {
    title: string;
    question: (name: string) => string;
    easter: (name: string) => string;
    sameDays: (name: string, dates: string) => string;
    warmth: (station: string, years: number, degrees: string) => string;
    dry: (percent: number) => string;
    caution: string;
    /** The weather service that measured, by the name it has in this language. */
    source: Record<Source, string>;
    caption: (source: Source, station: string, oneDay: boolean) => string;
    head: readonly [string, string, string];
  };
  about: {
    title: string;
    checked: (date: string) => string;
    website: (name: string) => string;
    dateSource: string;
    weatherIn: (place: string) => string;
    all: string;
  };
  articles: {
    onweer: string;
    hittegolf: string;
    ijzel: string;
    windkracht: string;
    klimaat: string;
    regenradar: string;
  };
}

const nl: EventsTexts = {
  title: (country) =>
    `Weer bij festivals en evenementen in ${country === "be" ? "België " : ""}2027 | OpenWeer`,
  description: (country) =>
    `Het weer bij festivals, sportevenementen en feestdagen in ${country === "be" ? "België" : "Nederland"}: live regenradar, de verwachting per dag en de metingen van de afgelopen tien jaar.`,
  heading: ["Weer bij", "evenementen."],
  intro: (country) =>
    `Van carnaval tot ${country === "be" ? "Pukkelpop" : "Lowlands"}: de radar op het terrein, het weer op deze dagen in eerdere jaren en de verwachting zodra het evenement binnen acht dagen valt.`,
  show: "Toon",
  filters: {
    all: "Alles",
    festivals: "Festivals",
    sport: "Sport",
    holidays: "Feestdagen",
  },
  empty: "Er staan nu geen evenementen op de lijst. Kom snel terug.",
  credit:
    "Datums van de organisatoren zelf, aangevuld uit Wikidata (CC0). Elke week bijgewerkt.",
  firstDay: String,
  range: (start, end) => `${start} t/m ${end}`,
  ongoing: "Nu bezig",
  alsoOngoing: ", nu bezig",
  tomorrow: "Morgen",
  inDays: (days) => `Over ${days} dagen`,
  highs: (low, high) => `${low} tot ${high}`,
  missing: "Evenement niet gevonden | OpenWeer",
  kind: {
    sport: "Sport",
    festival: "Festival",
    cultural: "Cultuur",
    national: "Hele land",
  },
  pageTitle: (name) => `Weer ${name}: verwachting en regenradar`,
  shortTitle: (name) => `Weer ${name}`,
  pageDescription: (name, dates, place, rest) =>
    `${name} is op ${dates}${place ? ` in ${place}` : ""}: ${rest}`,
  shortDescription: (name, dates, rest) => `${name}, ${dates}: ${rest}`,
  withHistory:
    "live regenradar, de verwachting per dag en hoe het weer in eerdere jaren was.",
  withoutHistory:
    "live regenradar met de regen per vijf minuten, en de verwachting per dag.",
  forecast: "Verwachting",
  tooEarly: {
    before: "De verwachting verschijnt hier zodra ",
    after: " binnen acht dagen valt.",
  },
  past: {
    title: "Het weer in eerdere jaren",
    question: (name) => `Wat voor weer is het meestal bij ${name}?`,
    easter: (name) =>
      `De meetdagen voor ${name} schuiven elk jaar mee met Pasen.`,
    sameDays: (name, dates) =>
      `Voor ${name} vergelijken we elk jaar de metingen van ${dates}.`,
    warmth: (station, years, degrees) =>
      `In ${station} was de maximumtemperatuur op die dagen de afgelopen ${years} jaar gemiddeld ${degrees} graden.`,
    dry: (percent) =>
      `Op ${percent} procent van de dagen viel er minder dan 1 millimeter regen.`,
    caution:
      "Dat zijn metingen van eerdere jaren en geen verwachting voor deze keer.",
    source: { KNMI: "KNMI", DWD: "DWD", RMI: "KMI" },
    caption: (source, station, oneDay) =>
      `Gemeten door ${source === "DWD" ? "de" : "het"} ${nl.past.source[source]} in ${station}. ${oneDay ? "Per jaar het maximum en de regen van die dag." : "Per jaar de hoogste temperatuur en alle regen van deze dagen samen."}`,
    head: ["Jaar", "Hoogste temperatuur", "Regen"],
  },
  about: {
    title: "Over het evenement",
    checked: (date) => `Gecontroleerd op ${date}`,
    website: (name) => `Website van ${name}`,
    dateSource: "Bron van de datum",
    weatherIn: (place) => `Weer in ${place}`,
    all: "Alle evenementen",
  },
  articles: {
    onweer: "Wat doe je bij onweer?",
    hittegolf: "Wanneer is het een hittegolf?",
    ijzel: "Wat is ijzel?",
    windkracht: "Wat betekent windkracht?",
    klimaat: "Het weer per maand in Nederland",
    regenradar: "Hoe betrouwbaar is de regenradar?",
  },
};

const en: EventsTexts = {
  title: () => "Weather at festivals and events in 2027 | OpenRainRadar",
  description: () =>
    "The weather at festivals, sports events and holidays in the UK, the Netherlands, Belgium and Germany: live rain radar and a forecast for each day.",
  heading: ["Weather at", "events."],
  intro: () =>
    "From the Boat Race to Lowlands: the radar at the site, the forecast once the event is eight days away or less and, outside the UK, the weather on these days in earlier years.",
  show: "Show",
  filters: {
    all: "All",
    festivals: "Festivals",
    sport: "Sport",
    holidays: "Holidays",
  },
  empty: "There are no events on the list right now. Come back soon.",
  credit:
    "Dates come from the organisers, with additions from Wikidata (CC0). Updated every week.",
  firstDay: String,
  range: (start, end) => `${start} to ${end}`,
  ongoing: "On now",
  alsoOngoing: ", on now",
  tomorrow: "Tomorrow",
  inDays: (days) => `In ${days} days`,
  highs: (low, high) => `${low} to ${high}`,
  missing: "Event not found | OpenRainRadar",
  kind: {
    sport: "Sport",
    festival: "Festival",
    cultural: "Culture",
    national: "Nationwide",
  },
  pageTitle: (name) => `Weather ${name}: forecast and rain radar`,
  shortTitle: (name) => `Weather ${name}`,
  pageDescription: (name, dates, place, rest) =>
    `${name}, ${dates}${place ? ` in ${place}` : ""}: ${rest}`,
  shortDescription: (name, dates, rest) => `${name}, ${dates}: ${rest}`,
  withHistory:
    "live rain radar, the forecast by day and what the weather was like in earlier years.",
  withoutHistory:
    "live rain radar with rain in five-minute steps, and the forecast for each day.",
  forecast: "Forecast",
  tooEarly: {
    before: "The forecast appears here once ",
    after: " is eight days away or less.",
  },
  past: {
    title: "The weather in earlier years",
    question: (name) => `What is the weather usually like at ${name}?`,
    easter: (name) =>
      `The days we compare for ${name} move with Easter every year.`,
    sameDays: (name, dates) =>
      `For ${name} we compare the measurements of ${dates} every year.`,
    warmth: (station, years, degrees) =>
      `In ${station}, the average high on those days over the past ${years} years was ${degrees} degrees.`,
    dry: (percent) =>
      `On ${percent} percent of the days, less than 1 millimetre of rain fell.`,
    caution:
      "These are measurements from earlier years, not a forecast for this time.",
    source: { KNMI: "KNMI", DWD: "DWD", RMI: "RMI" },
    caption: (source, station, oneDay) =>
      `Measured by ${source} in ${station}. ${oneDay ? "For each year, the high and the rain of that day." : "For each year, the highest temperature and all the rain of these days together."}`,
    head: ["Year", "Highest temperature", "Rain"],
  },
  about: {
    title: "About the event",
    checked: (date) => `Checked on ${date}`,
    website: (name) => `Website of ${name}`,
    dateSource: "Source of the date",
    weatherIn: (place) => `Weather in ${place}`,
    all: "All events",
  },
  articles: {
    onweer: "What should you do in a thunderstorm?",
    hittegolf: "When is it a heatwave?",
    ijzel: "What is glaze ice?",
    windkracht: "What does wind force mean?",
    klimaat: "The weather by month in the Netherlands",
    regenradar: "How reliable is the rain radar?",
  },
};

const fr: EventsTexts = {
  title: () => "Météo des festivals et événements 2027 | OpenWeer",
  description: () =>
    "La météo des festivals, événements sportifs et jours fériés en Belgique : radar de pluie en direct, prévisions par jour et dix ans de mesures.",
  heading: ["Météo des", "événements."],
  intro: () =>
    "Du carnaval à Pukkelpop : le radar sur place, le temps qu’il a fait ces jours-là les années précédentes et les prévisions dès que l’événement a lieu dans les huit jours.",
  show: "Afficher",
  filters: {
    all: "Tout",
    festivals: "Festivals",
    sport: "Sport",
    holidays: "Fériés",
  },
  empty:
    "Il n’y a pas d’événement sur la liste pour l’instant. Revenez bientôt.",
  credit:
    "Dates fournies par les organisateurs, complétées par Wikidata (CC0). Mise à jour chaque semaine.",
  firstDay: (day) => (day === 1 ? "1er" : String(day)),
  range: (start, end) => `${start} au ${end}`,
  ongoing: "En cours",
  alsoOngoing: ", en cours",
  tomorrow: "Demain",
  inDays: (days) => `Dans ${days} jours`,
  highs: (low, high) => `${low} à ${high}`,
  missing: "Événement introuvable | OpenWeer",
  kind: {
    sport: "Sport",
    festival: "Festival",
    cultural: "Culture",
    national: "Tout le pays",
  },
  pageTitle: (name) => `Météo ${name} : prévisions et radar`,
  shortTitle: (name) => `Météo ${name}`,
  pageDescription: (name, dates, place, rest) =>
    `${name}, ${dates}${place ? `, ${place}` : ""} : ${rest}`,
  shortDescription: (name, dates, rest) => `${name}, ${dates} : ${rest}`,
  withHistory:
    "radar de pluie en direct, prévisions par jour et le temps des années précédentes.",
  withoutHistory:
    "radar de pluie en direct, pluie par cinq minutes et prévisions par jour.",
  forecast: "Prévisions",
  tooEarly: {
    before: "Les prévisions apparaîtront ici huit jours avant ",
    after: ".",
  },
  past: {
    title: "Le temps des années précédentes",
    question: (name) => `Quel temps fait-il d’habitude pour ${name} ?`,
    easter: (name) =>
      `Les jours comparés pour ${name} suivent la date de Pâques.`,
    sameDays: (name, dates) =>
      `Pour ${name}, nous comparons chaque année les mesures du ${dates}.`,
    warmth: (station, years, degrees) =>
      `À la station ${station}, il a fait ${degrees} degrés au plus chaud de la journée, en moyenne sur ${years} ans.`,
    dry: (percent) =>
      `${percent} pour cent des jours ont eu moins de 1 millimètre de pluie.`,
    caution: "Ce sont des mesures passées, pas une prévision.",
    source: { KNMI: "KNMI", DWD: "DWD", RMI: "IRM" },
    caption: (source, station, oneDay) =>
      `Mesures ${source === "RMI" ? "de l’" : "du "}${fr.past.source[source]}, station ${station}. ${oneDay ? "Maximum et pluie du jour, par année." : "Maximum et pluie totale de ces jours, par année."}`,
    head: ["Année", "Température maximale", "Pluie"],
  },
  about: {
    title: "À propos de l’événement",
    checked: (date) => `Vérifié le ${date}`,
    website: (name) => `Site de ${name}`,
    dateSource: "Source de la date",
    weatherIn: (place) => `Météo à ${place}`,
    all: "Tous les événements",
  },
  articles: {
    onweer: "Que faire en cas d’orage ?",
    hittegolf: "Quand parle-t-on de vague de chaleur ?",
    ijzel: "Qu’est-ce que le verglas ?",
    windkracht: "Que signifie la force du vent ?",
    klimaat: "La météo par mois aux Pays-Bas",
    regenradar: "Le radar de pluie est-il fiable ?",
  },
};

const de: EventsTexts = {
  title: () => "Wetter bei Festivals und Events 2027 | OpenRegenradar",
  description: () =>
    "Das Wetter bei Festivals, Sportevents und Feiertagen in Deutschland: Live-Regenradar, Vorhersage pro Tag und Messwerte aus zehn Jahren.",
  heading: ["Wetter bei", "Events."],
  intro: () =>
    "Vom Karneval bis zum Oktoberfest: das Radar am Gelände, das Wetter an diesen Tagen in früheren Jahren und die Vorhersage, sobald das Event höchstens acht Tage entfernt ist.",
  show: "Anzeigen",
  filters: {
    all: "Alle",
    festivals: "Festivals",
    sport: "Sport",
    holidays: "Feiertage",
  },
  empty: "Gerade stehen keine Events auf der Liste. Schau bald wieder vorbei.",
  credit:
    "Termine von den Veranstaltern, ergänzt aus Wikidata (CC0). Jede Woche aktualisiert.",
  firstDay: (day) => `${day}.`,
  range: (start, end) => `${start} bis ${end}`,
  ongoing: "Läuft gerade",
  alsoOngoing: ", läuft gerade",
  tomorrow: "Morgen",
  inDays: (days) => `In ${days} Tagen`,
  highs: (low, high) => `${low} bis ${high}`,
  missing: "Event nicht gefunden | OpenRegenradar",
  kind: {
    sport: "Sport",
    festival: "Festival",
    cultural: "Kultur",
    national: "Landesweit",
  },
  pageTitle: (name) => `Wetter ${name}: Vorhersage und Regenradar`,
  shortTitle: (name) => `Wetter ${name}`,
  pageDescription: (name, dates, place, rest) =>
    `${name}, ${dates}${place ? ` in ${place}` : ""}: ${rest}`,
  shortDescription: (name, dates, rest) => `${name}, ${dates}: ${rest}`,
  withHistory:
    "Live-Regenradar, die Vorhersage pro Tag und Messwerte zum Wetter in früheren Jahren.",
  withoutHistory:
    "Live-Regenradar, Regen in Fünf-Minuten-Schritten und Vorhersage pro Tag.",
  forecast: "Vorhersage",
  tooEarly: {
    before: "Die Vorhersage erscheint hier acht Tage vor ",
    after: ".",
  },
  past: {
    title: "Das Wetter in früheren Jahren",
    question: (name) => `Wie ist das Wetter bei ${name} meistens?`,
    easter: (name) =>
      `Die Vergleichstage für ${name} verschieben sich jedes Jahr mit Ostern.`,
    sameDays: (name, dates) =>
      `Für ${name} vergleichen wir jedes Jahr die Messwerte vom ${dates}.`,
    warmth: (station, years, degrees) =>
      `In ${station} lag die Höchsttemperatur an diesen Tagen in den letzten ${years} Jahren im Schnitt bei ${degrees} Grad.`,
    dry: (percent) =>
      `An ${percent} Prozent der Tage fiel weniger als 1 Millimeter Regen.`,
    caution:
      "Das sind Messwerte aus früheren Jahren und keine Vorhersage für dieses Mal.",
    source: { KNMI: "KNMI", DWD: "DWD", RMI: "KMI" },
    caption: (source, station, oneDay) =>
      `Gemessen vom ${de.past.source[source]} in ${station}. ${oneDay ? "Pro Jahr der Höchstwert und der Regen an diesem Tag." : "Pro Jahr die höchste Temperatur und der gesamte Regen dieser Tage."}`,
    head: ["Jahr", "Höchste Temperatur", "Regen"],
  },
  about: {
    title: "Über das Event",
    checked: (date) => `Geprüft am ${date}`,
    website: (name) => `Website von ${name}`,
    dateSource: "Quelle des Termins",
    weatherIn: (place) => `Wetter in ${place}`,
    all: "Alle Events",
  },
  articles: {
    onweer: "Was tun bei Gewitter?",
    hittegolf: "Wann ist es eine Hitzewelle?",
    ijzel: "Was ist Glatteis?",
    windkracht: "Was bedeutet Windstärke?",
    klimaat: "Das Wetter pro Monat in den Niederlanden",
    regenradar: "Wie zuverlässig ist das Regenradar?",
  },
};

export const eventsTexts: Texts<EventsTexts> = { nl, en, fr, de };
