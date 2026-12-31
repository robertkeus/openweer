/** Bar above the header on phones and tablets: the app in their own store. */

import { useTexts } from "~/i18n/LanguageContext";
import { siteTexts } from "~/i18n/texts/site";
import { closeAppLink, STORES } from "~/lib/app-link";
import { Icon } from "./icons";

const SHOWN_FOR = {
  ios: "in-data-[app=ios]:flex",
  android: "in-data-[app=android]:flex",
};

export function AppLink() {
  const t = useTexts(siteTexts);
  return (
    <aside
      aria-label={t.app.label}
      className="hidden h-[var(--app-bar)] flex-none items-stretch bg-surface in-data-app:flex"
    >
      {STORES.map(({ os, href }) => (
        <a
          key={os}
          href={href}
          className={`hidden flex-1 items-center gap-2.5 pl-[var(--gutter)] text-sm font-medium -outline-offset-2 ${SHOWN_FOR[os]}`}
        >
          {t.app[os]}
          <Icon name="ArrowRight" className="size-[18px]" />
        </a>
      ))}
      <button
        type="button"
        onClick={closeAppLink}
        aria-label={t.close}
        className="mr-[calc(var(--gutter)-12px)] grid w-12 cursor-pointer place-items-center -outline-offset-2"
      >
        <Icon name="Close" className="size-5" />
      </button>
    </aside>
  );
}
