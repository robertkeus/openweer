/**
 * One article of the knowledge base. Text is plain language with two marks:
 * `**vet**` and `[label](/pad)`. That is also Markdown, so llms-full.txt can
 * use it as it is. Links are Dutch paths in every language; the page adds
 * the prefix.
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

export const TOPICS = ["Klimaat", "Gevaarlijk weer", "Meten", "Apps"] as const;

export type Topic = (typeof TOPICS)[number];

export interface Article {
  /** Lowercase words and hyphens: the last part of the address. */
  slug: string;
  topic: Topic;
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

/** Everything a reader sees. The rest is the same in every language. */
type ArticleText = Pick<
  Article,
  | "name"
  | "title"
  | "description"
  | "heading"
  | "answer"
  | "sections"
  | "questions"
  | "sources"
>;

/** A translation: all of the text, with the address and dates of the Dutch article. */
export function translated(dutch: Article, text: ArticleText): Article {
  return { ...dutch, ...text };
}
