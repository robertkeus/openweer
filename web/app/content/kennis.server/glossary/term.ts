export interface Term {
  /** Anchor on /kennis/begrippen, the same in every language. */
  id: string;
  name: string;
  text: string;
  /** Slug of the article that says more. */
  article?: string;
}
