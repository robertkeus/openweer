import { type Clause, Clauses } from "./Clauses";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

interface Props {
  title: React.ReactNode;
  lead: string;
  updated: string;
  clauses: readonly Clause[];
}

/** Privacy, terms and docs. */
export function LegalPage({ title, lead, updated, clauses }: Props) {
  return (
    <>
      <SiteHeader />
      <main className="wrap pb-12 lg:pb-[120px]">
        <div className="grid gap-3 pb-8 pt-6 lg:grid-cols-[1fr_432px] lg:items-end lg:gap-6 lg:py-[72px]">
          <h1 className="display text-[56px] lg:text-[132px]">{title}</h1>
          <div className="grid gap-2.5 lg:pb-3.5">
            <p className="title max-w-[300px] text-xl lg:max-w-none lg:text-[28px]">
              {lead}
            </p>
            <p className="label text-muted">Laatst bijgewerkt: {updated}</p>
          </div>
        </div>
        <Clauses clauses={clauses} />
      </main>
      <SiteFooter />
    </>
  );
}
