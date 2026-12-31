import { useTexts } from "~/i18n/LanguageContext";
import { siteTexts } from "~/i18n/texts/site";
import { Icon } from "./icons";

/**
 * Full-screen sheet for phones, on the native <dialog>: focus stays inside,
 * Escape closes it and focus returns to where it came from.
 */
export function Sheet({
  ref,
  title,
  aside,
  children,
}: {
  ref: React.Ref<HTMLDialogElement>;
  title: string;
  aside?: string;
  children: React.ReactNode;
}) {
  const t = useTexts(siteTexts);
  return (
    <dialog ref={ref} aria-label={title} className="sheet">
      <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b border-ink bg-bg pl-2 pr-5">
        <form method="dialog">
          <button
            aria-label={t.close}
            className="grid size-11 cursor-pointer place-items-center"
          >
            <Icon name="Close" className="size-6" />
          </button>
        </form>
        <h2 className="title text-xl">{title}</h2>
        {aside ? <p className="label ml-auto text-muted">{aside}</p> : null}
      </header>
      <div className="px-5">{children}</div>
    </dialog>
  );
}
