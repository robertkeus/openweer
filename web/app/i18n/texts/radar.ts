/** The map and the timeline under it. */

import type { Frame } from "~/lib/api";
import type { Texts } from "../languages";

interface RadarTexts {
  /** Where a frame comes from. */
  kind: Record<Frame["kind"], string>;
  now: string;
  /** "over 40 minuten", "20 minuten geleden"; never called for now itself. */
  relative: (
    amount: number,
    unit: "minutes" | "hours",
    past: boolean,
  ) => string;
  perHour: string;
  measured: string;
  expected: string;
  model: string;
  timeline: string;
  timePicker: string;
  play: string;
  pause: string;
  dry: string;
  amountPerHour: (mm: string) => string;
  hoursAhead: string;
  horizonOption: (hours: number) => string;
  horizonLabel: (hours: number) => string;
  horizonUntil: (withModel: boolean, until: string) => string;
  howFarAhead: string;
  radar: string;
  mapLabel: string;
  mapLoading: string;
  mapControl: string;
  zoomIn: string;
  zoomOut: string;
  noData: string;
  yourPlace: string;
  legend: string;
  cellSize: (km: string) => string;
}

const nl: RadarTexts = {
  kind: {
    observed: "Radarmeting",
    nowcast: "Verwachting",
    hourly: "Weermodel",
  },
  now: "nu",
  relative: (amount, unit, past) => {
    const span = `${amount} ${unit === "minutes" ? "minuten" : "uur"}`;
    return past ? `${span} geleden` : `over ${span}`;
  },
  perHour: "mm/u",
  measured: "Gemeten",
  expected: "Verwacht",
  model: "Weermodel",
  timeline: "Regenradar tijdlijn",
  timePicker: "Tijdkiezer voor de regenradar",
  play: "Speel af",
  pause: "Pauzeer",
  dry: "droog",
  amountPerHour: (mm) => `${mm} mm per uur`,
  hoursAhead: "Uren vooruit",
  horizonOption: (hours) => `${hours} uur`,
  horizonLabel: (hours) => `${hours} uur vooruit`,
  horizonUntil: (withModel, until) =>
    `${withModel ? "Radar en weermodel" : "Radar"}, tot ${until}`,
  howFarAhead: "Hoe ver vooruit",
  radar: "Regenradar",
  mapLabel:
    "Regenradar Nederland, België, Duitsland en het Verenigd Koninkrijk",
  mapLoading: "Kaart laden",
  mapControl: "Kaart bedienen",
  zoomIn: "Zoom in",
  zoomOut: "Zoom uit",
  noData: "Geen gegevens",
  yourPlace: "Jouw plek",
  legend:
    "Legenda: blauw is regen, van 0,1 tot meer dan 10 millimeter per uur; hoe donkerder, hoe harder. In het donkere thema is lichter harder.",
  cellSize: (km) => `Eén vakje is ${km}`,
};

const en: RadarTexts = {
  kind: {
    observed: "Radar reading",
    nowcast: "Forecast",
    hourly: "Weather model",
  },
  now: "now",
  relative: (amount, unit, past) => {
    const span = `${amount} ${amount === 1 ? unit.slice(0, -1) : unit}`;
    return past ? `${span} ago` : `in ${span}`;
  },
  perHour: "mm/h",
  measured: "Measured",
  expected: "Expected",
  model: "Weather model",
  timeline: "Rain radar timeline",
  timePicker: "Choose a time on the rain radar",
  play: "Play",
  pause: "Pause",
  dry: "dry",
  amountPerHour: (mm) => `${mm} mm per hour`,
  hoursAhead: "Hours ahead",
  horizonOption: (hours) => `${hours} hours`,
  horizonLabel: (hours) => `${hours} hours ahead`,
  horizonUntil: (withModel, until) =>
    `${withModel ? "Radar and weather model" : "Radar"}, until ${until}`,
  howFarAhead: "How far ahead",
  radar: "Rain radar",
  mapLabel: "Rain radar for the Netherlands, Belgium, Germany and the UK",
  mapLoading: "Loading map",
  mapControl: "Use the map",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  noData: "No data",
  yourPlace: "Your place",
  legend:
    "Legend: blue is rain, from 0.1 to more than 10 millimetres per hour; the darker, the heavier. In the dark theme, lighter is heavier.",
  cellSize: (km) => `One cell is ${km}`,
};

const fr: RadarTexts = {
  kind: {
    observed: "Mesure radar",
    nowcast: "Prévision",
    hourly: "Modèle météo",
  },
  now: "maintenant",
  relative: (amount, unit, past) => {
    const word = unit === "minutes" ? "minute" : "heure";
    const span = `${amount} ${word}${amount > 1 ? "s" : ""}`;
    return past ? `il y a ${span}` : `dans ${span}`;
  },
  perHour: "mm/h",
  measured: "Mesuré",
  expected: "Prévu",
  model: "Modèle météo",
  timeline: "Chronologie du radar de pluie",
  timePicker: "Choisir l’heure sur le radar de pluie",
  play: "Lecture",
  pause: "Pause",
  dry: "sec",
  amountPerHour: (mm) => `${mm} mm par heure`,
  hoursAhead: "Heures à l’avance",
  horizonOption: (hours) => `${hours} heures`,
  horizonLabel: (hours) => `${hours} heures à l’avance`,
  horizonUntil: (withModel, until) =>
    `${withModel ? "Radar et modèle météo" : "Radar"}, jusqu’à ${until}`,
  howFarAhead: "Jusqu’à quand",
  radar: "Radar de pluie",
  mapLabel:
    "Radar de pluie pour la Belgique, les Pays-Bas, l’Allemagne et le Royaume-Uni",
  mapLoading: "Chargement de la carte",
  mapControl: "Utiliser la carte",
  zoomIn: "Zoom avant",
  zoomOut: "Zoom arrière",
  noData: "Pas de données",
  yourPlace: "Votre lieu",
  legend:
    "Légende : le bleu indique la pluie, de 0,1 à plus de 10 millimètres par heure ; plus c’est foncé, plus il pleut. Avec le thème sombre, plus c’est clair, plus il pleut.",
  cellSize: (km) => `Une case fait ${km}`,
};

const de: RadarTexts = {
  kind: {
    observed: "Radarmessung",
    nowcast: "Vorhersage",
    hourly: "Wettermodell",
  },
  now: "jetzt",
  relative: (amount, unit, past) => {
    const one = unit === "minutes" ? "Minute" : "Stunde";
    const span = `${amount} ${amount === 1 ? one : `${one}n`}`;
    return past ? `vor ${span}` : `in ${span}`;
  },
  perHour: "mm/h",
  measured: "Gemessen",
  expected: "Erwartet",
  model: "Wettermodell",
  timeline: "Zeitleiste des Regenradars",
  timePicker: "Uhrzeit auf dem Regenradar wählen",
  play: "Abspielen",
  pause: "Pause",
  dry: "trocken",
  amountPerHour: (mm) => `${mm} mm pro Stunde`,
  hoursAhead: "Stunden voraus",
  horizonOption: (hours) => `${hours} Stunden`,
  horizonLabel: (hours) => `${hours} Stunden voraus`,
  horizonUntil: (withModel, until) =>
    `${withModel ? "Radar und Wettermodell" : "Radar"}, bis ${until}`,
  howFarAhead: "Wie weit voraus",
  radar: "Regenradar",
  mapLabel:
    "Regenradar für Deutschland, die Niederlande, Belgien und Großbritannien",
  mapLoading: "Karte wird geladen",
  mapControl: "Karte bedienen",
  zoomIn: "Vergrößern",
  zoomOut: "Verkleinern",
  noData: "Keine Daten",
  yourPlace: "Dein Ort",
  legend:
    "Legende: Blau ist Regen, von 0,1 bis mehr als 10 Millimeter pro Stunde; je dunkler, desto stärker. Im dunklen Design gilt: je heller, desto stärker.",
  cellSize: (km) => `Ein Feld: ${km}`,
};

export const radarTexts: Texts<RadarTexts> = { nl, en, fr, de };
