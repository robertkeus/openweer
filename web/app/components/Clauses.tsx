import { useTexts } from "~/i18n/LanguageContext";
import { siteTexts } from "~/i18n/texts/site";

export interface Clause {
  title: string;
  body: React.ReactNode;
}

/** Running text: an index on the left, numbered clauses on the right. */
export function Clauses({ clauses }: { clauses: readonly Clause[] }) {
  const t = useTexts(siteTexts);
  return (
    <div className="grid lg:grid-cols-[318px_1fr] lg:gap-x-[138px]">
      <nav aria-label={t.contents} className="hidden lg:block">
        <ol className="sticky top-6 border-t border-ink">
          {clauses.map((c, i) => (
            <li key={c.title} className="border-t border-line first:border-0">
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
      <div className="min-w-0">
        {clauses.map((c, i) => (
          <section
            key={c.title}
            id={String(i + 1)}
            className="grid gap-x-6 border-t border-ink pb-8 pt-3.5 lg:grid-cols-[90px_1fr] lg:pb-14 lg:pt-[18px]"
          >
            <span aria-hidden="true" className="label hidden pt-2.5 lg:block">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="clause min-w-0 max-w-[600px]">
              <h2 className="title text-xl lg:text-[28px]">{c.title}</h2>
              {c.body}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
