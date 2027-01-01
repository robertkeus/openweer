/** Finding a place, and the page of one city. */

import type { GeolocationProblem } from "~/lib/geolocation";
import type { Country } from "~/lib/locations";
import type { Texts } from "../languages";

interface PlaceTexts {
  label: string;
  search: string;
  useCurrent: string;
  results: string;
  searching: string;
  notFound: string;
  unknown: string;
  /** In search results only for places abroad. */
  country: Readonly<Record<Country, string>>;
  yourLocation: string;
  coordinates: (lat: string, lon: string) => string;
  problem: Record<GeolocationProblem, string>;
  outside: string;
  others: string;
  radarAt: (time: string) => string;
  page: {
    missing: string;
    title: (place: string, eightDays: boolean) => string;
    /** `knmi`: whether the radar images of this place are KNMI's. */
    description: (place: string, knmi: boolean) => string;
    openRadar: string;
    toDays: string;
    nextHours: string;
  };
  climate: {
    title: (place: string) => string;
    basis: string;
    belgianInstitute: string;
    basisBelgium: string;
    noRain: string;
    basisGermany: string;
    /** Follows basisGermany at a station that has daily values for all years. */
    germanRecords: string;
    basisBritain: string;
    compare: string;
    mean: string;
    rain: string;
    rainDays: string;
    sun: string;
    hours: (hours: number) => string;
    on: (value: string, date: string) => string;
    summerDays: string;
    tropicalDays: string;
    frostDays: string;
    wettest: string;
    driest: string;
    hottest: string;
    coldest: string;
    wettestDay: string;
  };
}

const nl: PlaceTexts = {
  label: "Plaats",
  search: "Zoek een plaats",
  useCurrent: "Gebruik mijn huidige locatie",
  results: "Plaatsen",
  searching: "Zoeken",
  notFound:
    "Geen plaats gevonden in Nederland, België, Duitsland of het Verenigd Koninkrijk.",
  unknown: "Onbekend",
  country: {
    nl: "Nederland",
    be: "België",
    de: "Duitsland",
    gb: "Verenigd Koninkrijk",
  },
  yourLocation: "Jouw locatie",
  coordinates: (lat, lon) => `${lat}° N, ${lon}° O`,
  problem: {
    unsupported: "Je browser ondersteunt geen locatiebepaling.",
    denied:
      "Geen toestemming gekregen voor je locatie. Kies hieronder “Niet nu” en zoek je plaats via de balk bovenaan.",
    unavailable:
      "Je browser kon je locatie niet bepalen. Kies “Niet nu” en zoek je plaats via de balk bovenaan.",
    timeout:
      "Het bepalen van je locatie duurde te lang. Probeer het opnieuw, of zoek je plaats via de balk bovenaan.",
    failed:
      "Er ging iets mis bij het ophalen van je locatie. Zoek je plaats via de balk bovenaan.",
  },
  outside:
    "Je locatie ligt buiten Nederland, België, Duitsland en het Verenigd Koninkrijk. Daar hebben we geen radar.",
  others: "Andere plaatsen",
  radarAt: (time) => `Radar ${time}`,
  page: {
    missing: "Plaats niet gevonden | OpenWeer",
    title: (place, eightDays) =>
      `Weer ${place}: regenradar en ${eightDays ? "8 dagen vooruit" : "verwachting"}`,
    description: (place, knmi) =>
      `Hoe laat regent het in ${place}? Bekijk de ${knmi ? "KNMI-regenradar" : "regenradar"} per vijf minuten en de verwachting per dag en per uur via Open-Meteo.`,
    openRadar: "Open op de radar",
    toDays: "Naar het weer per dag en uur",
    nextHours: "Regen komende 2 uur, mm/u",
  },
  climate: {
    title: (place) => `Het klimaat in ${place}`,
    basis:
      "Gemiddelden over 1991-2020 en uitersten sinds 1991, door OpenWeer berekend uit de dagwaarden van het KNMI.",
    belgianInstitute: "KMI",
    basisBelgium:
      "Gemiddelden over 2006-2025 en uitersten sinds 2006, door OpenWeer berekend uit open data van het KMI, het Belgische weerinstituut (CC BY 4.0).",
    noRain:
      "Regen staat er niet bij, omdat bij dit station te veel metingen ontbreken.",
    basisGermany:
      "Gemiddelden over 1991-2020 van de Duitse weerdienst DWD (CC BY 4.0).",
    germanRecords:
      "Uitersten sinds 1991, door OpenWeer berekend uit de dagwaarden van de DWD.",
    basisBritain:
      "Gemiddelden over 1991-2020 van het Met Office, de Britse weerdienst (© Crown copyright, Open Government Licence v3.0). De gemiddelde temperatuur heeft OpenWeer berekend uit de gemiddelde maxima en minima.",
    compare: "Vergelijk met de rest van Nederland",
    mean: "Gemiddeld per jaar",
    rain: "Regen per jaar",
    rainDays: "Dagen met 1 mm regen of meer",
    sun: "Zon per jaar",
    hours: (hours) => `${hours} uur`,
    on: (value, date) => `${value} op ${date}`,
    summerDays: "Dagen van 25 °C of meer",
    tropicalDays: "Dagen van 30 °C of meer",
    frostDays: "Dagen met vorst",
    wettest: "Natste maand",
    driest: "Droogste maand",
    hottest: "Warmste dag",
    coldest: "Koudste dag",
    wettestDay: "Natste dag",
  },
};

const en: PlaceTexts = {
  label: "Place",
  search: "Search for a place",
  useCurrent: "Use my current location",
  results: "Places",
  searching: "Searching",
  notFound: "No place found in the Netherlands, Belgium, Germany or the UK.",
  unknown: "Unknown",
  country: {
    nl: "The Netherlands",
    be: "Belgium",
    de: "Germany",
    gb: "United Kingdom",
  },
  yourLocation: "Your location",
  coordinates: (lat, lon) => `${lat}° N, ${lon}° E`,
  problem: {
    unsupported: "Your browser can’t find your location.",
    denied:
      "We don’t have permission to use your location. Search for your place instead.",
    unavailable:
      "Your browser couldn’t find your location. Search for your place instead.",
    timeout:
      "Finding your location took too long. Try again, or search for your place.",
    failed:
      "Something went wrong while finding your location. Search for your place instead.",
  },
  outside:
    "Your location is outside the Netherlands, Belgium, Germany and the UK. We have no radar there.",
  others: "Other places",
  radarAt: (time) => `Radar ${time}`,
  page: {
    missing: "Place not found | OpenRainRadar",
    title: (place, eightDays) =>
      `${place} rain radar and ${eightDays ? "8-day weather forecast" : "weather forecast"}`,
    description: (place, knmi) =>
      `When will it rain in ${place}? See the ${knmi ? "KNMI rain radar" : "rain radar"} in five-minute steps and the forecast by day and by hour from Open-Meteo.`,
    openRadar: "Open on the radar",
    toDays: "Weather by day and hour",
    nextHours: "Rain in the next 2 hours, mm/h",
  },
  climate: {
    title: (place) => `The climate in ${place}`,
    basis:
      "Averages for 1991-2020 and extremes since 1991, calculated by OpenRainRadar from KNMI’s daily values.",
    belgianInstitute: "RMI",
    basisBelgium:
      "Averages for 2006-2025 and extremes since 2006, calculated by OpenRainRadar from open data of RMI, the Belgian weather institute (CC BY 4.0).",
    noRain: "Rain is left out, because this station misses too many readings.",
    basisGermany:
      "Averages for 1991-2020 from the German weather service DWD (CC BY 4.0).",
    germanRecords:
      "Extremes since 1991, calculated by OpenRainRadar from DWD’s daily values.",
    basisBritain:
      "Averages for 1991-2020 from the Met Office, the British weather service (© Crown copyright, Open Government Licence v3.0). OpenRainRadar calculated the average temperature from the average highs and lows.",
    compare: "Compare with the rest of the Netherlands",
    mean: "Average over the year",
    rain: "Rain per year",
    rainDays: "Days with 1 mm of rain or more",
    sun: "Sunshine per year",
    hours: (hours) => `${hours} hours`,
    on: (value, date) => `${value} on ${date}`,
    summerDays: "Days of 25 °C or more",
    tropicalDays: "Days of 30 °C or more",
    frostDays: "Days with frost",
    wettest: "Wettest month",
    driest: "Driest month",
    hottest: "Hottest day",
    coldest: "Coldest day",
    wettestDay: "Wettest day",
  },
};

const fr: PlaceTexts = {
  label: "Lieu",
  search: "Chercher un lieu",
  useCurrent: "Utiliser ma position actuelle",
  results: "Lieux",
  searching: "Recherche",
  notFound:
    "Aucun lieu trouvé en Belgique, aux Pays-Bas, en Allemagne ou au Royaume-Uni.",
  unknown: "Inconnu",
  country: {
    nl: "Pays-Bas",
    be: "Belgique",
    de: "Allemagne",
    gb: "Royaume-Uni",
  },
  yourLocation: "Votre position",
  coordinates: (lat, lon) => `${lat}° N, ${lon}° E`,
  problem: {
    unsupported: "Votre navigateur ne permet pas de déterminer votre position.",
    denied:
      "Nous n’avons pas l’autorisation d’utiliser votre position. Cherchez plutôt votre lieu par son nom.",
    unavailable:
      "Votre navigateur n’a pas pu déterminer votre position. Cherchez plutôt votre lieu par son nom.",
    timeout:
      "La recherche de votre position a pris trop de temps. Réessayez ou cherchez votre lieu par son nom.",
    failed:
      "Un problème est survenu en cherchant votre position. Cherchez plutôt votre lieu par son nom.",
  },
  outside:
    "Votre position se trouve hors de la Belgique, des Pays-Bas, de l’Allemagne et du Royaume-Uni. Nous n’y avons pas de radar.",
  others: "Autres villes",
  radarAt: (time) => `Radar ${time}`,
  page: {
    missing: "Lieu introuvable | OpenWeer",
    title: (place, eightDays) =>
      `Météo ${place} : radar et ${eightDays ? "prévisions à 8 jours" : "prévisions"}`,
    description: (place, knmi) =>
      `Quand va-t-il pleuvoir à ${place} ? Suivez le radar de pluie${knmi ? " du KNMI" : ""} par cinq minutes et les prévisions par jour et par heure d’Open-Meteo.`,
    openRadar: "Ouvrir sur le radar",
    toDays: "Voir la météo par jour et par heure",
    nextHours: "Pluie, 2 prochaines heures, mm/h",
  },
  climate: {
    title: (place) => `Le climat à ${place}`,
    basis:
      "Moyennes de 1991 à 2020 et extrêmes depuis 1991, calculés par OpenWeer à partir des valeurs quotidiennes du KNMI.",
    belgianInstitute: "IRM",
    basisBelgium:
      "Moyennes de 2006 à 2025 et extrêmes depuis 2006, calculés par OpenWeer à partir des données ouvertes de l’IRM, l’institut météorologique belge (CC BY 4.0).",
    noRain:
      "La pluie n’y figure pas, car il manque trop de mesures à cette station.",
    basisGermany:
      "Moyennes de 1991 à 2020 du service météorologique allemand DWD (CC BY 4.0).",
    germanRecords:
      "Extrêmes depuis 1991, calculés par OpenWeer à partir des valeurs quotidiennes du DWD.",
    basisBritain:
      "Moyennes de 1991 à 2020 du Met Office, le service météorologique britannique (© Crown copyright, Open Government Licence v3.0). OpenWeer a calculé la température moyenne à partir des moyennes des maximales et des minimales.",
    compare: "Comparer avec le reste des Pays-Bas",
    mean: "Moyenne annuelle",
    rain: "Pluie par an",
    rainDays: "Jours avec 1 mm de pluie ou plus",
    sun: "Soleil par an",
    hours: (hours) => `${hours} heures`,
    on: (value, date) => `${value} le ${date}`,
    summerDays: "Jours à 25 °C ou plus",
    tropicalDays: "Jours à 30 °C ou plus",
    frostDays: "Jours de gel",
    wettest: "Mois le plus humide",
    driest: "Mois le plus sec",
    hottest: "Jour le plus chaud",
    coldest: "Jour le plus froid",
    wettestDay: "Jour le plus humide",
  },
};

const de: PlaceTexts = {
  label: "Ort",
  search: "Ort suchen",
  useCurrent: "Meinen aktuellen Standort verwenden",
  results: "Orte",
  searching: "Suche läuft",
  notFound:
    "Kein Ort in Deutschland, den Niederlanden, Belgien oder Großbritannien gefunden.",
  unknown: "Unbekannt",
  country: {
    nl: "Niederlande",
    be: "Belgien",
    de: "Deutschland",
    gb: "Großbritannien",
  },
  yourLocation: "Dein Standort",
  coordinates: (lat, lon) => `${lat}° N, ${lon}° O`,
  problem: {
    unsupported: "Dein Browser kann deinen Standort nicht bestimmen.",
    denied:
      "Wir dürfen deinen Standort nicht verwenden. Such deinen Ort stattdessen über den Namen.",
    unavailable:
      "Dein Browser konnte deinen Standort nicht bestimmen. Such deinen Ort stattdessen über den Namen.",
    timeout:
      "Die Suche nach deinem Standort hat zu lange gedauert. Versuch es noch einmal oder such deinen Ort über den Namen.",
    failed:
      "Beim Bestimmen deines Standorts ist etwas schiefgelaufen. Such deinen Ort stattdessen über den Namen.",
  },
  outside:
    "Dein Standort liegt außerhalb von Deutschland, den Niederlanden, Belgien und Großbritannien. Dort haben wir kein Radar.",
  others: "Andere Orte",
  radarAt: (time) => `Radar ${time}`,
  page: {
    missing: "Ort nicht gefunden | OpenRegenradar",
    title: (place, eightDays) =>
      `Regenradar ${place} und ${eightDays ? "Wetter für 8 Tage" : "Wettervorhersage"}`,
    description: (place, knmi) =>
      `Wann regnet es in ${place}? Sieh dir das ${knmi ? "KNMI-Regenradar" : "Regenradar"} in Schritten von fünf Minuten und die Vorhersage pro Tag und Stunde von Open-Meteo an.`,
    openRadar: "Auf dem Radar öffnen",
    toDays: "Zum Wetter pro Tag und Stunde",
    nextHours: "Regen, nächste 2 Stunden, mm/h",
  },
  climate: {
    title: (place) => `Das Klima in ${place}`,
    basis:
      "Mittelwerte für 1991 bis 2020 und Extremwerte seit 1991, von OpenRegenradar aus den Tageswerten des KNMI berechnet.",
    belgianInstitute: "KMI",
    basisBelgium:
      "Mittelwerte für 2006 bis 2025 und Extremwerte seit 2006, von OpenRegenradar aus offenen Daten des belgischen Wetterinstituts KMI berechnet (CC BY 4.0).",
    noRain:
      "Regen steht nicht dabei, weil an dieser Station zu viele Messungen fehlen.",
    basisGermany:
      "Mittelwerte für 1991 bis 2020 vom Deutschen Wetterdienst DWD (CC BY 4.0).",
    germanRecords:
      "Extremwerte seit 1991, von OpenRegenradar aus den Tageswerten des DWD berechnet.",
    basisBritain:
      "Mittelwerte für 1991 bis 2020 vom britischen Wetterdienst Met Office (© Crown copyright, Open Government Licence v3.0). Die mittlere Temperatur hat OpenRegenradar aus den mittleren Höchst- und Tiefstwerten berechnet.",
    compare: "Mit den übrigen Niederlanden vergleichen",
    mean: "Jahresmittel",
    rain: "Regen pro Jahr",
    rainDays: "Tage mit 1 mm Regen oder mehr",
    sun: "Sonne pro Jahr",
    hours: (hours) => `${hours} Stunden`,
    on: (value, date) => `${value} am ${date}`,
    summerDays: "Tage mit 25 °C oder mehr",
    tropicalDays: "Tage mit 30 °C oder mehr",
    frostDays: "Tage mit Frost",
    wettest: "Nassester Monat",
    driest: "Trockenster Monat",
    hottest: "Wärmster Tag",
    coldest: "Kältester Tag",
    wettestDay: "Nassester Tag",
  },
};

export const placeTexts: Texts<PlaceTexts> = { nl, en, fr, de };
