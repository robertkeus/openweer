/** Weather questions for the AI assistant. */

import type { Texts } from "../languages";

interface Starter {
  label: string;
  /** What the model receives. */
  prompt: string;
}

interface AskTexts {
  title: string;
  aside: string;
  headline: readonly [string, string];
  you: string;
  thinking: string;
  label: string;
  placeholder: string;
  placeholderIn: (place: string) => string;
  stop: string;
  send: string;
  clear: string;
  starters: readonly [Starter, Starter, Starter, Starter];
  error: { notConfigured: string; failed: string; busy: string; lost: string };
  /** Added to a question, for as long as the API can't answer in this language. */
  answerIn: string | null;
}

const nl: AskTexts = {
  title: "Vraag het",
  aside: "AI-antwoord op basis van KNMI-data",
  headline: ["Stel een", "weervraag."],
  you: "Jij",
  thinking: "Even kijken",
  label: "Stel een vraag aan de AI",
  placeholder: "Stel een vraag",
  placeholderIn: (place) => `Stel een vraag over het weer in ${place}`,
  stop: "Stop het antwoord",
  send: "Verstuur",
  clear: "Wis het gesprek",
  starters: [
    {
      label: "Wanneer kan ik droog naar buiten?",
      prompt:
        "Op basis van de huidige neerslagverwachting voor mijn locatie, wanneer is het komende 2 uur het meest droog?",
    },
    {
      label: "Kan ik nu fietsen?",
      prompt:
        "Is het verstandig om de komende 30 minuten te fietsen op mijn locatie? Houd rekening met regen en intensiteit.",
    },
    {
      label: "Leg het weer uit",
      prompt:
        "Leg het huidige weerbeeld op mijn locatie in begrijpelijke taal uit. Geef ook tips voor de komende 2 uur.",
    },
    {
      label: "Vergelijk met steden in de buurt",
      prompt:
        "Vergelijk de regen op mijn locatie met andere grote steden in Nederland. Waar is het droger?",
    },
  ],
  error: {
    notConfigured: "De AI-assistent is nog niet geconfigureerd.",
    failed: "De AI-assistent kon je vraag niet beantwoorden.",
    busy: "De AI-assistent is even druk. Probeer het zo opnieuw.",
    lost: "De verbinding met de AI viel weg.",
  },
  answerIn: null,
};

const en: AskTexts = {
  title: "Ask",
  aside: "AI answer based on KNMI data",
  headline: ["Ask about", "the weather."],
  you: "You",
  thinking: "Checking",
  label: "Ask the AI a question",
  placeholder: "Ask a question",
  placeholderIn: (place) => `Ask a question about the weather in ${place}`,
  stop: "Stop the answer",
  send: "Send",
  clear: "Clear the conversation",
  starters: [
    {
      label: "When can I go out and stay dry?",
      prompt:
        "Based on the current rain forecast for my location, when will it be driest in the next 2 hours?",
    },
    {
      label: "Can I cycle now?",
      prompt:
        "Is it wise to cycle at my location in the next 30 minutes? Take rain and its intensity into account.",
    },
    {
      label: "Explain the weather",
      prompt:
        "Explain the current weather at my location in plain language. Add tips for the next 2 hours.",
    },
    {
      label: "Compare with nearby cities",
      prompt:
        "Compare the rain at my location with other large cities in the Netherlands. Where is it drier?",
    },
  ],
  error: {
    notConfigured: "The AI assistant hasn’t been set up yet.",
    failed: "The AI assistant couldn’t answer your question.",
    busy: "The AI assistant is busy right now. Try again in a moment.",
    lost: "The connection to the AI was lost.",
  },
  answerIn: null,
};

const fr: AskTexts = {
  title: "Poser une question",
  aside: "Réponse de l’IA à partir des données du KNMI",
  headline: ["Une question", "sur la météo ?"],
  you: "Vous",
  thinking: "Un instant",
  label: "Poser une question à l’IA",
  placeholder: "Posez une question",
  placeholderIn: (place) => `Posez une question sur la météo à ${place}`,
  stop: "Arrêter la réponse",
  send: "Envoyer",
  clear: "Effacer la conversation",
  starters: [
    {
      label: "Quand puis-je sortir au sec ?",
      prompt:
        "D’après les prévisions de pluie actuelles pour ma position, quel sera le moment le plus sec dans les 2 prochaines heures ?",
    },
    {
      label: "Puis-je faire du vélo maintenant ?",
      prompt:
        "Est-il raisonnable de faire du vélo là où je suis dans les 30 prochaines minutes ? Tenez compte de la pluie et de son intensité.",
    },
    {
      label: "Expliquez-moi la météo",
      prompt:
        "Expliquez en langage simple la météo actuelle là où je suis. Donnez aussi des conseils pour les 2 prochaines heures.",
    },
    {
      label: "Comparer avec les villes voisines",
      prompt:
        "Comparez la pluie là où je suis avec celle d’autres grandes villes. Où fait-il plus sec ?",
    },
  ],
  error: {
    notConfigured: "L’assistant IA n’est pas encore configuré.",
    failed: "L’assistant IA n’a pas pu répondre à votre question.",
    busy: "L’assistant IA est très demandé. Réessayez dans un instant.",
    lost: "La connexion avec l’IA a été interrompue.",
  },
  answerIn: "Répondez en français.",
};

const de: AskTexts = {
  title: "Frag nach",
  aside: "KI-Antwort auf Basis von KNMI-Daten",
  headline: ["Frag nach", "dem Wetter."],
  you: "Du",
  thinking: "Moment",
  label: "Der KI eine Frage stellen",
  placeholder: "Stell eine Frage",
  placeholderIn: (place) => `Stell eine Frage zum Wetter in ${place}`,
  stop: "Antwort stoppen",
  send: "Senden",
  clear: "Gespräch löschen",
  starters: [
    {
      label: "Wann komme ich trocken raus?",
      prompt:
        "Wann ist es laut der aktuellen Regenvorhersage für meinen Standort in den nächsten 2 Stunden am trockensten?",
    },
    {
      label: "Kann ich jetzt Rad fahren?",
      prompt:
        "Ist es sinnvoll, in den nächsten 30 Minuten an meinem Standort Rad zu fahren? Berücksichtige den Regen und wie stark er ist.",
    },
    {
      label: "Erklär mir das Wetter",
      prompt:
        "Erklär das aktuelle Wetter an meinem Standort in einfacher Sprache. Gib auch Tipps für die nächsten 2 Stunden.",
    },
    {
      label: "Mit Städten in der Nähe vergleichen",
      prompt:
        "Vergleich den Regen an meinem Standort mit anderen großen Städten. Wo ist es trockener?",
    },
  ],
  error: {
    notConfigured: "Der KI-Assistent ist noch nicht eingerichtet.",
    failed: "Der KI-Assistent konnte deine Frage nicht beantworten.",
    busy: "Der KI-Assistent ist gerade ausgelastet. Versuch es gleich noch einmal.",
    lost: "Die Verbindung zur KI ist abgebrochen.",
  },
  answerIn: "Antworte auf Deutsch.",
};

export const askTexts: Texts<AskTexts> = { nl, en, fr, de };
