import { useTexts } from "~/i18n/LanguageContext";
import { Link } from "~/i18n/Link";
import { siteTexts } from "~/i18n/texts/site";
import type { Crumb } from "~/lib/seo";

/** The way back up. The last crumb is the page itself. */
export function Breadcrumbs({ crumbs }: { crumbs: readonly Crumb[] }) {
  const t = useTexts(siteTexts);
  return (
    <nav aria-label={t.breadcrumbs}>
      <ol className="label flex flex-wrap items-center gap-x-2 text-muted">
        {crumbs.map((crumb, i) => (
          <li key={crumb.path} className="flex items-center gap-x-2">
            {i > 0 ? <span aria-hidden="true">/</span> : null}
            {i === crumbs.length - 1 ? (
              <span aria-current="page">{crumb.name}</span>
            ) : (
              <Link
                to={crumb.path}
                className="inline-flex min-h-6 items-center underline underline-offset-3 hover:text-ink"
              >
                {crumb.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
