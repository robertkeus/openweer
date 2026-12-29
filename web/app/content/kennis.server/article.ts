/**
 * One article of the knowledge base. Text is plain Dutch with two marks:
 * `**vet**` and `[label](/pad)`. That is also Markdown, so llms-full.txt can
 * use it as it is.
 */

export type Block =
  | string
  | { list: readonly string[] }
  | {
      table: {
        caption: string;
        head: readonly string[];
        rows: readonly (readonly string[])[];
        /** Column of rain amounts that also gets a bar. */
        rainColumn?: number;
      };
    };

export interface Section {
  heading: string;
  body: readonly Block[];
}

export interface Source {
  label: string;
  url: string;
}

export const TOPICS = ["Klimaat", "Gevaarlijk weer", "Meten"] as const;

export interface Article {
  /** Lowercase words and hyphens: the last part of the address. */
  slug: string;
  topic: (typeof TOPICS)[number];
  /** Short name for lists, links and the breadcrumb. */
  name: string;
  /** For search results: 30 to 60 characters. */
  title: string;
  /** For search results: 110 to 160 characters. */
  description: string;
  heading: string;
  /** Answers the heading on its own, in 40 to 60 words. */
  answer: string;
  sections: readonly Section[];
  questions: readonly { question: string; answer: string }[];
  sources: readonly Source[];
  /** Slugs of articles to read next. */
  related: readonly string[];
  /** yyyy-MM-dd. `updated` only changes when the text does. */
  published: string;
  updated: string;
}
