/** Around the articles and the glossary; the articles are in content/. */

import type { Topic } from "~/content/kennis.server/article";
import type { Texts } from "../languages";

interface KnowledgeTexts {
  name: string;
  title: string;
  description: string;
  heading: string;
  intro: string;
  topic: Record<Topic, string>;
  words: string;
  /** The glossary: as a name in lists, and what it holds. */
  glossary: {
    name: string;
    count: (terms: number) => string;
    title: string;
    description: string;
    heading: string;
    intro: string;
    link: string;
    more: (article: string) => string;
  };
  updatedOn: string;
  byline: string;
  questions: string;
  sources: string;
  readNext: string;
  missing: string;
  markdown: {
    address: string;
    byline: (published: string, updated: string) => string;
    updated: (date: string) => string;
  };
}

/** "Hittegolf" inside a sentence; "IJzel" and names keep their capitals. */
function lowerFirst(name: string): string {
  if (name.startsWith("IJ")) return `ij${name.slice(2)}`;
  return name.charAt(0).toLowerCase() + name.slice(1);
}

const nl: KnowledgeTexts = {
  name: "Kennis",
  title: "Kennis over weer en klimaat in Nederland | OpenWeer",
  description:
    "Uitleg over het weer en het klimaat in Nederland: hittegolven, onweer, ijzel, windkracht, klimaatverandering en de zeespiegel. Kort, met cijfers en bronnen.",
  heading: "Weer en klimaat uitgelegd.",
  intro:
    "Korte antwoorden op vragen over het weer in Nederland. De cijfers komen van het KNMI en andere onderzoekers, met een link naar de bron. Wat onzeker is, staat er ook bij.",
  topic: {
    Klimaat: "Klimaat",
    "Gevaarlijk weer": "Gevaarlijk weer",
    Meten: "Meten",
    Apps: "Apps",
  },
  words: "Woorden",
  glossary: {
    name: "Begrippen",
    count: (terms) => `${terms} weerwoorden in een of twee zinnen uitgelegd`,
    title: "Weerbegrippen: van Beaufort tot witte kerst | OpenWeer",
    description:
      "Weerwoorden kort uitgelegd: wat is een nowcast, een ijsdag, een hoosbui, het neerslagtekort of een tropische dag? Elk begrip in een of twee zinnen.",
    heading: "Weerbegrippen",
    intro:
      "Woorden uit het weerbericht en uit onze artikelen, elk in een of twee zinnen.",
    link: "Weerbegrippen uitgelegd",
    more: (article) => `Meer over ${lowerFirst(article)}`,
  },
  updatedOn: "Laatst bijgewerkt op",
  byline: "Door OpenWeer, laatst bijgewerkt op",
  questions: "Veelgestelde vragen",
  sources: "Bronnen",
  readNext: "Lees ook",
  missing: "Pagina niet gevonden | OpenWeer",
  markdown: {
    address: "Adres:",
    byline: (published, updated) =>
      `Door OpenWeer · Gepubliceerd op ${published} · Bijgewerkt: ${updated}`,
    updated: (date) => `Bijgewerkt: ${date}`,
  },
};

const en: KnowledgeTexts = {
  name: "Guides",
  title: "Weather and climate in the Netherlands | OpenRainRadar",
  description:
    "The weather and climate of the Netherlands explained: heatwaves, thunderstorms, glaze ice, wind force, climate change and sea level, with sources.",
  heading: "Weather and climate explained.",
  intro:
    "Short answers to questions about the weather in the Netherlands. The figures come from KNMI, the Dutch weather institute, and other researchers, with a link to the source. We also say what is uncertain.",
  topic: {
    Klimaat: "Climate",
    "Gevaarlijk weer": "Severe weather",
    Meten: "Measuring",
    Apps: "Apps",
  },
  words: "Words",
  glossary: {
    name: "Glossary",
    count: (terms) => `${terms} weather words explained in a sentence or two`,
    title: "Weather words explained, A to Z | OpenRainRadar",
    description:
      "Weather words explained briefly: what is a nowcast, an ice day, a cloudburst, a rainfall deficit or a tropical day? Each one in a sentence or two.",
    heading: "Weather words",
    intro:
      "Words from the weather forecast and from our guides, each in a sentence or two.",
    link: "Weather words explained",
    more: (article) => `Read more: ${article}`,
  },
  updatedOn: "Last updated on",
  byline: "By OpenRainRadar, last updated on",
  questions: "Frequently asked questions",
  sources: "Sources",
  readNext: "Read next",
  missing: "Page not found | OpenRainRadar",
  markdown: {
    address: "Address:",
    byline: (published, updated) =>
      `By OpenRainRadar · Published on ${published} · Updated: ${updated}`,
    updated: (date) => `Updated: ${date}`,
  },
};

const fr: KnowledgeTexts = {
  name: "Dossiers",
  title: "Météo et climat aux Pays-Bas expliqués | OpenWeer",
  description:
    "Le temps et le climat aux Pays-Bas expliqués : vagues de chaleur, orages, verglas, vent, changement climatique et niveau de la mer, avec les sources.",
  heading: "La météo et le climat expliqués.",
  intro:
    "Des réponses courtes à vos questions sur le temps aux Pays-Bas. Les chiffres viennent du KNMI, l’institut météo néerlandais, et d’autres chercheurs, avec un lien vers la source. Nous disons aussi ce qui est incertain.",
  topic: {
    Klimaat: "Climat",
    "Gevaarlijk weer": "Temps dangereux",
    Meten: "Mesurer",
    Apps: "Applis",
  },
  words: "Mots",
  glossary: {
    name: "Lexique",
    count: (terms) =>
      `${terms} mots de la météo expliqués en une ou deux phrases`,
    title: "Lexique météo : les mots expliqués | OpenWeer",
    description:
      "Les mots de la météo en bref : qu’est-ce qu’une prévision immédiate, un jour de glace, un déficit pluviométrique ou un jour tropical ?",
    heading: "Lexique météo",
    intro:
      "Les mots des bulletins météo et de nos dossiers, chacun en une ou deux phrases.",
    link: "Les mots de la météo expliqués",
    more: (article) => `En savoir plus : ${article}`,
  },
  updatedOn: "Dernière mise à jour le",
  byline: "Par OpenWeer, dernière mise à jour le",
  questions: "Questions fréquentes",
  sources: "Sources",
  readNext: "À lire aussi",
  missing: "Page introuvable | OpenWeer",
  markdown: {
    address: "Adresse :",
    byline: (published, updated) =>
      `Par OpenWeer · Publié le ${published} · Mis à jour : ${updated}`,
    updated: (date) => `Mis à jour : ${date}`,
  },
};

const de: KnowledgeTexts = {
  name: "Wissen",
  title: "Wetter und Klima in den Niederlanden | OpenRegenradar",
  description:
    "Wetter und Klima in den Niederlanden erklärt: Hitzewellen, Gewitter, Glatteis, Windstärke, Klimawandel und Meeresspiegel. Kurz, mit Zahlen und Quellen.",
  heading: "Wetter und Klima erklärt.",
  intro:
    "Kurze Antworten auf Fragen zum Wetter in den Niederlanden. Die Zahlen kommen vom niederländischen Wetterdienst KNMI und anderen Forschenden, mit Link zur Quelle. Was unsicher ist, steht auch dabei.",
  topic: {
    Klimaat: "Klima",
    "Gevaarlijk weer": "Unwetter",
    Meten: "Messen",
    Apps: "Apps",
  },
  words: "Wörter",
  glossary: {
    name: "Begriffe",
    count: (terms) => `${terms} Wetterwörter in ein oder zwei Sätzen erklärt`,
    title: "Wetterbegriffe einfach erklärt | OpenRegenradar",
    description:
      "Wetterwörter kurz erklärt: Was ist ein Nowcast, ein Eistag, ein Wolkenbruch, ein Niederschlagsdefizit oder ein Tropentag? Jeweils in ein, zwei Sätzen.",
    heading: "Wetterbegriffe",
    intro:
      "Wörter aus dem Wetterbericht und aus unseren Artikeln, jeweils in ein oder zwei Sätzen.",
    link: "Wetterbegriffe erklärt",
    more: (article) => `Mehr dazu: ${article}`,
  },
  updatedOn: "Zuletzt aktualisiert am",
  byline: "Von OpenRegenradar, zuletzt aktualisiert am",
  questions: "Häufige Fragen",
  sources: "Quellen",
  readNext: "Lies auch",
  missing: "Seite nicht gefunden | OpenRegenradar",
  markdown: {
    address: "Adresse:",
    byline: (published, updated) =>
      `Von OpenRegenradar · Veröffentlicht am ${published} · Aktualisiert: ${updated}`,
    updated: (date) => `Aktualisiert: ${date}`,
  },
};

export const knowledgeTexts: Texts<KnowledgeTexts> = { nl, en, fr, de };
