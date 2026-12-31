/** The days, the hours and the weather measured now. */

import type { ConditionKind } from "~/lib/api";
import type { Texts } from "../languages";

interface DaysTexts {
  condition: Record<ConditionKind, string>;
  /** When the station can't say what the sky looks like. */
  conditionUnknown: string;
  today: string;
  tomorrow: string;
  title: (days: number, place: string) => string;
  comingDays: string;
  unavailable: string;
  hoursUnavailable: string;
  chooseDay: string;
  /** Read out before the lowest temperature. */
  lowest: string;
  /** "1,7 mm verwacht, min. 12°" */
  summary: (rain: string, lowest: string) => string;
  rainUnknown: string;
  rainExpected: (mm: string) => string;
  noRainExpected: string;
  dry: string;
  chanceOfRain: string;
  perHour: string;
  nowHour: (hour: string) => string;
  rows: {
    time: string;
    sky: string;
    temp: string;
    rain: string;
    chance: string;
  };
  wind: string;
  windSpeed: (kmh: number) => string;
  gusts: (kmh: number) => string;
  humidity: string;
  range: (low: string, high: string) => string;
  uv: string;
  uvWord: {
    low: string;
    moderate: string;
    high: string;
    veryHigh: string;
    extreme: string;
  };
  sun: string;
  sunset: (time: string) => string;
  airHumidity: string;
  rainLast24h: string;
  pressure: string;
  feelsLike: (temperature: string) => string;
  noMeasurements: string;
  station: (network: string, name: string) => string;
}

const nl: DaysTexts = {
  condition: {
    clear: "Helder",
    "partly-cloudy": "Half bewolkt",
    cloudy: "Bewolkt",
    fog: "Mist",
    drizzle: "Motregen",
    rain: "Regen",
    thunder: "Onweer",
    snow: "Sneeuw",
    unknown: "—",
  },
  conditionUnknown: "Onbekend",
  today: "Vandaag",
  tomorrow: "Morgen",
  title: (days, place) => `${days} dagen in ${place}`,
  comingDays: "Komende dagen",
  unavailable: "De verwachting is even niet beschikbaar.",
  hoursUnavailable: "De uren zijn even niet beschikbaar.",
  chooseDay: "Kies een dag voor het weer per uur.",
  lowest: "minimaal",
  summary: (rain, lowest) => `${rain}, min. ${lowest}`,
  rainUnknown: "Neerslag onbekend",
  rainExpected: (mm) => `${mm} mm verwacht`,
  noRainExpected: "Geen regen verwacht",
  dry: "Droog",
  chanceOfRain: "kans op regen",
  perHour: "Weer per uur",
  nowHour: (hour) => `${hour}, nu`,
  rows: {
    time: "Tijd",
    sky: "Lucht",
    temp: "Temp.",
    rain: "Regen, mm",
    chance: "Kans",
  },
  wind: "Wind",
  windSpeed: (kmh) => `${kmh} km/u`,
  gusts: (kmh) => `stoten ${kmh}`,
  humidity: "Vochtigheid",
  range: (low, high) => `${low} tot ${high}`,
  uv: "UV-index",
  uvWord: {
    low: "Laag",
    moderate: "Matig",
    high: "Hoog",
    veryHigh: "Zeer hoog",
    extreme: "Extreem",
  },
  sun: "Zon",
  sunset: (time) => `Onder ${time}`,
  airHumidity: "Luchtvochtigheid",
  rainLast24h: "Regen, laatste 24 uur",
  pressure: "Luchtdruk",
  feelsLike: (temperature) => `Voelt als ${temperature}`,
  noMeasurements: "Voor deze plek zijn er nu geen metingen.",
  station: (network, name) => `${network}-station ${name}`,
};

const en: DaysTexts = {
  condition: {
    clear: "Clear",
    "partly-cloudy": "Partly cloudy",
    cloudy: "Cloudy",
    fog: "Fog",
    drizzle: "Drizzle",
    rain: "Rain",
    thunder: "Thunder",
    snow: "Snow",
    unknown: "—",
  },
  conditionUnknown: "Unknown",
  today: "Today",
  tomorrow: "Tomorrow",
  title: (days, place) => `${days} days in ${place}`,
  comingDays: "Coming days",
  unavailable: "The forecast isn’t available right now.",
  hoursUnavailable: "The hours aren’t available right now.",
  chooseDay: "Choose a day to see the weather by the hour.",
  lowest: "low",
  summary: (rain, lowest) => `${rain}, low ${lowest}`,
  rainUnknown: "Rain unknown",
  rainExpected: (mm) => `${mm} mm expected`,
  noRainExpected: "No rain expected",
  dry: "Dry",
  chanceOfRain: "chance of rain",
  perHour: "Weather by the hour",
  nowHour: (hour) => `${hour}, now`,
  rows: {
    time: "Time",
    sky: "Sky",
    temp: "Temp.",
    rain: "Rain, mm",
    chance: "Chance",
  },
  wind: "Wind",
  windSpeed: (kmh) => `${kmh} km/h`,
  gusts: (kmh) => `gusts ${kmh}`,
  humidity: "Humidity",
  range: (low, high) => `${low} to ${high}`,
  uv: "UV index",
  uvWord: {
    low: "Low",
    moderate: "Moderate",
    high: "High",
    veryHigh: "Very high",
    extreme: "Extreme",
  },
  sun: "Sun",
  sunset: (time) => `Sets ${time}`,
  airHumidity: "Humidity",
  rainLast24h: "Rain, last 24 hours",
  pressure: "Air pressure",
  feelsLike: (temperature) => `Feels like ${temperature}`,
  noMeasurements: "There are no measurements for this place right now.",
  station: (network, name) => `${network} station ${name}`,
};

const fr: DaysTexts = {
  condition: {
    clear: "Dégagé",
    "partly-cloudy": "Partiellement nuageux",
    cloudy: "Couvert",
    fog: "Brouillard",
    drizzle: "Bruine",
    rain: "Pluie",
    thunder: "Orage",
    snow: "Neige",
    unknown: "—",
  },
  conditionUnknown: "Inconnu",
  today: "Aujourd’hui",
  tomorrow: "Demain",
  title: (days, place) => `${days} jours à ${place}`,
  comingDays: "Prochains jours",
  unavailable: "Les prévisions ne sont pas disponibles pour l’instant.",
  hoursUnavailable: "Les heures ne sont pas disponibles pour l’instant.",
  chooseDay: "Choisissez un jour pour voir la météo heure par heure.",
  lowest: "minimum",
  summary: (rain, lowest) => `${rain}, min. ${lowest}`,
  rainUnknown: "Pluie inconnue",
  rainExpected: (mm) => `${mm} mm prévus`,
  noRainExpected: "Pas de pluie prévue",
  dry: "Sec",
  chanceOfRain: "de risque de pluie",
  perHour: "Météo heure par heure",
  nowHour: (hour) => `${hour}, maintenant`,
  rows: {
    time: "Heure",
    sky: "Ciel",
    temp: "Temp.",
    rain: "Pluie, mm",
    chance: "Risque",
  },
  wind: "Vent",
  windSpeed: (kmh) => `${kmh} km/h`,
  gusts: (kmh) => `rafales ${kmh}`,
  humidity: "Humidité",
  range: (low, high) => `${low} à ${high}`,
  uv: "Indice UV",
  uvWord: {
    low: "Faible",
    moderate: "Modéré",
    high: "Élevé",
    veryHigh: "Très élevé",
    extreme: "Extrême",
  },
  sun: "Soleil",
  sunset: (time) => `Coucher ${time}`,
  airHumidity: "Humidité de l’air",
  rainLast24h: "Pluie, dernières 24 h",
  pressure: "Pression",
  feelsLike: (temperature) => `Ressenti ${temperature}`,
  noMeasurements: "Pas de mesures pour ce lieu en ce moment.",
  station: (network, name) => `Station ${network} ${name}`,
};

const de: DaysTexts = {
  condition: {
    clear: "Klar",
    "partly-cloudy": "Teils bewölkt",
    cloudy: "Bewölkt",
    fog: "Nebel",
    drizzle: "Nieselregen",
    rain: "Regen",
    thunder: "Gewitter",
    snow: "Schnee",
    unknown: "—",
  },
  conditionUnknown: "Unbekannt",
  today: "Heute",
  tomorrow: "Morgen",
  title: (days, place) => `${days} Tage in ${place}`,
  comingDays: "Nächste Tage",
  unavailable: "Die Vorhersage ist gerade nicht verfügbar.",
  hoursUnavailable: "Die Stunden sind gerade nicht verfügbar.",
  chooseDay: "Wähle einen Tag für das Wetter pro Stunde.",
  lowest: "Tiefstwert",
  summary: (rain, lowest) => `${rain}, min. ${lowest}`,
  rainUnknown: "Niederschlag unbekannt",
  rainExpected: (mm) => `${mm} mm erwartet`,
  noRainExpected: "Kein Regen erwartet",
  dry: "Trocken",
  chanceOfRain: "Regenwahrscheinlichkeit",
  perHour: "Wetter pro Stunde",
  nowHour: (hour) => `${hour}, jetzt`,
  rows: {
    time: "Zeit",
    sky: "Himmel",
    temp: "Temp.",
    rain: "Regen, mm",
    chance: "Risiko",
  },
  wind: "Wind",
  windSpeed: (kmh) => `${kmh} km/h`,
  gusts: (kmh) => `Böen ${kmh}`,
  humidity: "Feuchte",
  range: (low, high) => `${low} bis ${high}`,
  uv: "UV-Index",
  uvWord: {
    low: "Niedrig",
    moderate: "Mäßig",
    high: "Hoch",
    veryHigh: "Sehr hoch",
    extreme: "Extrem",
  },
  sun: "Sonne",
  sunset: (time) => `Unter ${time}`,
  airHumidity: "Luftfeuchtigkeit",
  rainLast24h: "Regen, letzte 24 Stunden",
  pressure: "Luftdruck",
  feelsLike: (temperature) => `Gefühlt ${temperature}`,
  noMeasurements: "Für diesen Ort gibt es gerade keine Messwerte.",
  station: (network, name) => `${network}-Station ${name}`,
};

export const daysTexts: Texts<DaysTexts> = { nl, en, fr, de };
