/** What llms.txt tells AI assistants about the site. */

import type { Texts } from "../languages";

interface LlmsTexts {
  summary: string;
  sources: string;
  now: string;
  radar: string;
  events: string;
  api: string;
  webmcp: string;
  apps: string;
  app: string;
  cities: string;
  knowledge: string;
  glossary: string;
  languages: string;
  optional: string;
  full: string;
}

export const llmsTexts: Texts<LlmsTexts> = {
  nl: {
    summary:
      "Gratis regenradar en weersverwachting voor Nederland, België, Duitsland en het Verenigd Koninkrijk. Zonder reclame, zonder tracking en zonder account. Open source (MIT).",
    sources:
      "Radar en metingen van het KNMI en, voor Duitsland, de DWD (CC BY 4.0). Voor het Verenigd Koninkrijk van het Met Office (CC BY-SA 4.0). De verwachting per dag en per uur komt via Open-Meteo en gaat tot acht dagen vooruit. OpenWeer geeft zelf geen waarschuwingen; die staan op knmi.nl, voor België op meteo.be, voor Duitsland op dwd.de en voor het Verenigd Koninkrijk op metoffice.gov.uk.",
    now: "Het weer van nu",
    radar:
      "kies je plaats in Nederland, België, Duitsland of het Verenigd Koninkrijk en bekijk de regenintensiteit in mm/u per vijf minuten voor de komende twee uur",
    events:
      "het weer bij festivals, sport en feestdagen, met metingen van eerdere jaren",
    api: "actuele gegevens ophalen, zonder sleutel. MCP-adres:",
    webmcp:
      "WebMCP: een AI-agent in de browser vindt deze tools ook op de website zelf, zonder iets te koppelen.",
    apps: "De app",
    app: "gratis en zonder reclame, met een melding voordat het gaat regenen en widgets",
    cities: "Het weer per stad",
    knowledge: "Kennis",
    glossary: "weerwoorden kort uitgelegd",
    languages: "Andere talen",
    optional: "Optioneel",
    full: "Alle artikelen in één bestand",
  },
  en: {
    summary:
      "Free rain radar and weather forecast for the UK, the Netherlands, Belgium and Germany. No ads, no tracking and no account. Open source (MIT). The English website of OpenWeer.",
    sources:
      "For the UK, radar and measurements come from the Met Office (CC BY-SA 4.0), for the Netherlands and Belgium from KNMI and for Germany mostly from DWD (CC BY 4.0). The forecast per day and per hour comes through Open-Meteo and looks up to eight days ahead. OpenRainRadar gives no weather warnings itself; find those on metoffice.gov.uk, for the Netherlands on knmi.nl, for Belgium on meteo.be and for Germany on dwd.de.",
    now: "The weather now",
    radar:
      "choose your place in the UK, the Netherlands, Belgium or Germany and see the rain intensity in mm/h, every five minutes for the next two hours",
    events: "the weather at festivals, sports events and public holidays",
    api: "get live data, without a key. MCP address:",
    webmcp:
      "WebMCP: an AI agent in the browser finds the same tools on the website itself, with nothing to connect.",
    apps: "The app",
    app: "free and without ads, with an alert before it rains and widgets",
    cities: "The weather per city",
    knowledge: "Knowledge",
    glossary: "weather words explained in short",
    languages: "Other languages",
    optional: "Optional",
    full: "All articles in one file",
  },
  fr: {
    summary:
      "Radar de pluie et prévisions météo gratuits pour la Belgique, les Pays-Bas, l’Allemagne et le Royaume-Uni. Sans publicité, sans suivi et sans compte. Open source (MIT).",
    sources:
      "Le radar et les mesures viennent du KNMI et, pour l’Allemagne, du DWD (CC BY 4.0). Pour le Royaume-Uni, du Met Office (CC BY-SA 4.0). Les prévisions par jour et par heure passent par Open-Meteo et vont jusqu’à huit jours. OpenWeer ne donne pas d’avertissements ; consultez meteo.be pour la Belgique, knmi.nl pour les Pays-Bas, dwd.de pour l’Allemagne et metoffice.gov.uk pour le Royaume-Uni.",
    now: "La météo maintenant",
    radar:
      "choisissez votre lieu en Belgique, aux Pays-Bas, en Allemagne ou au Royaume-Uni et voyez l’intensité de la pluie en mm/h, toutes les cinq minutes pour les deux prochaines heures",
    events: "la météo des festivals, du sport et des jours fériés",
    api: "obtenir des données actuelles, sans clé. Adresse MCP :",
    webmcp:
      "WebMCP : un agent d’IA dans le navigateur trouve les mêmes outils sur le site même, sans rien relier.",
    apps: "L’application",
    app: "gratuite et sans publicité, avec une alerte avant la pluie et des widgets",
    cities: "La météo par ville",
    knowledge: "Connaissances",
    glossary: "les mots de la météo expliqués en bref",
    languages: "Autres langues",
    optional: "Facultatif",
    full: "Tous les articles dans un seul fichier",
  },
  de: {
    summary:
      "Kostenloses Regenradar und Wettervorhersage für Deutschland, die Niederlande, Belgien und Großbritannien. Ohne Werbung, ohne Tracking und ohne Konto. Open Source (MIT). Die deutsche Website von OpenWeer.",
    sources:
      "Für Deutschland kommen Radar und Messwerte überwiegend vom DWD, für die Niederlande und Belgien vom KNMI (CC BY 4.0), für Großbritannien vom Met Office (CC BY-SA 4.0). Die Vorhersage pro Tag und pro Stunde kommt über Open-Meteo und reicht bis zu acht Tage voraus. OpenRegenradar gibt selbst keine Warnungen heraus; die stehen auf dwd.de, für die Niederlande auf knmi.nl, für Belgien auf meteo.be und für Großbritannien auf metoffice.gov.uk.",
    now: "Das Wetter jetzt",
    radar:
      "wähle deinen Ort in Deutschland, den Niederlanden, Belgien oder Großbritannien und sieh die Regenintensität in mm/h, alle fünf Minuten für die nächsten zwei Stunden",
    events: "das Wetter bei Festivals, Sport und an Feiertagen",
    api: "aktuelle Daten abrufen, ohne Schlüssel. MCP-Adresse:",
    webmcp:
      "WebMCP: Ein KI-Agent im Browser findet dieselben Tools auf der Website selbst, ohne etwas zu verbinden.",
    apps: "Die App",
    app: "kostenlos und ohne Werbung, mit einer Meldung vor dem Regen und Widgets",
    cities: "Das Wetter pro Stadt",
    knowledge: "Wissen",
    glossary: "Wetterbegriffe kurz erklärt",
    languages: "Andere Sprachen",
    optional: "Optional",
    full: "Alle Artikel in einer Datei",
  },
};
