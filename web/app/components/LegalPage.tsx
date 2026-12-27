import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export interface Clause {
  title: string;
  body: React.ReactNode;
}

interface Props {
  title: React.ReactNode;
  lead: string;
  updated: string;
  clauses: readonly Clause[];
}

/** Privacy, terms and docs: an index on the left, numbered clauses on the right. */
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
        <div className="grid lg:grid-cols-[318px_1fr] lg:gap-x-[138px]">
          <nav aria-label="Inhoud" className="hidden lg:block">
            <ol className="sticky top-6 border-t border-ink">
              {clauses.map((c, i) => (
                <li
                  key={c.title}
                  className="border-t border-line first:border-0"
                >
                  <a
                    href={`#${i + 1}`}
                    className="flex min-h-[43px] items-center py-2 text-sm font-medium hover:underline"
                  >
                    {c.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <div>
            {clauses.map((c, i) => (
              <section
                key={c.title}
                id={String(i + 1)}
                className="grid gap-x-6 border-t border-ink pb-8 pt-3.5 lg:grid-cols-[90px_1fr] lg:pb-14 lg:pt-[18px]"
              >
                <span
                  aria-hidden="true"
                  className="label hidden pt-2.5 lg:block"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="clause max-w-[600px]">
                  <h2 className="title text-xl lg:text-[28px]">{c.title}</h2>
                  {c.body}
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
