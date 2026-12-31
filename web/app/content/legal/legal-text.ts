import type { ReactNode } from "react";
import type { Clause } from "~/components/Clauses";

/** A page of running text (privacy, terms, docs) in one language. */
export interface LegalText {
  /** For search results. */
  meta: { title: string; description: string };
  title: ReactNode;
  lead: string;
  clauses: readonly Clause[];
}
