/** Weather questions: four starters, one field, answers from the AI assistant. */

import { useEffect, useId, useRef, useState } from "react";
import { useTexts } from "~/i18n/LanguageContext";
import { SITE_NAME } from "~/i18n/languages";
import { askTexts } from "~/i18n/texts/ask";
import type { ChatContext } from "~/lib/ai-chat";
import type { useAiChat } from "~/lib/use-ai-chat";
import { ChatMarkdown } from "./ChatMarkdown";
import { Icon } from "./icons";
import { SectionHead } from "./parts";

interface Props {
  chat: ReturnType<typeof useAiChat>;
  context: ChatContext;
}

export function AskSection({
  chat,
  context,
  index,
}: Props & { index: string }) {
  const t = useTexts(askTexts);
  return (
    <section
      aria-labelledby="vraag-kop"
      className="wrap hidden pb-[120px] pt-28 lg:block"
    >
      <SectionHead
        id="vraag-kop"
        index={index}
        title={t.title}
        aside={t.aside}
      />
      <div className="grid grid-cols-[432px_1fr] gap-x-[138px] pt-12">
        <div>
          <p className="display text-[56px]">
            {t.headline[0]}
            <br />
            {t.headline[1]}
          </p>
          <div className="pt-10">
            <Starters chat={chat} context={context} />
          </div>
        </div>
        <div className="border-t border-ink">
          <Conversation chat={chat} roomy />
          <div className="pt-6">
            <Composer chat={chat} context={context} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** The same, stacked for the phone sheet. */
export function AskPanel({ chat, context }: Props) {
  const t = useTexts(askTexts);
  const started = chat.messages.length > 0;
  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col pb-5 pt-6">
      {started ? null : (
        <p className="display pb-6 text-[46px]">
          {t.headline[0]}
          <br />
          {t.headline[1]}
        </p>
      )}
      <div className="flex-1">
        <Conversation chat={chat} />
        {started ? null : <Starters chat={chat} context={context} />}
      </div>
      <div className="sticky bottom-0 bg-bg py-3">
        <Composer chat={chat} context={context} short />
      </div>
    </div>
  );
}

function Starters({ chat, context }: Props) {
  const { starters } = useTexts(askTexts);
  return (
    <ul>
      {starters.map((s) => (
        <li key={s.label} className="border-t border-line">
          <button
            type="button"
            disabled={chat.isStreaming}
            onClick={() => void chat.send(s.prompt, context, s.label)}
            className="group flex min-h-[55px] w-full cursor-pointer items-center justify-between gap-4 text-left disabled:cursor-default"
          >
            {s.label}
            <Icon
              name="ArrowRight"
              className="size-[18px] flex-none transition-transform duration-150 group-hover:translate-x-1"
            />
          </button>
        </li>
      ))}
    </ul>
  );
}

function Conversation({
  chat,
  roomy = false,
}: {
  chat: Props["chat"];
  roomy?: boolean;
}) {
  const t = useTexts(askTexts);
  const siteName = useTexts(SITE_NAME);
  const { messages, pending, error } = chat;
  const row = roomy
    ? "grid grid-cols-[90px_1fr] gap-6 py-[22px]"
    : "grid gap-1.5 pb-[18px] pt-3.5";
  return (
    <div aria-live="polite" aria-busy={pending !== null}>
      {messages.map((m, i) => (
        <div key={i} className={`${row} border-b border-line`}>
          <p className="label pt-1 text-muted">
            {m.role === "user" ? t.you : siteName}
          </p>
          {m.role === "user" ? (
            <p className={`title ${roomy ? "text-[28px]" : "text-xl"}`}>
              {m.label ?? m.content}
            </p>
          ) : (
            <div
              className={`chat-answer max-w-[660px] ${roomy ? "text-lg" : ""}`}
            >
              <ChatMarkdown text={m.content} />
            </div>
          )}
        </div>
      ))}
      {pending !== null ? (
        <div className={row}>
          <p className="label pt-1 text-muted">{siteName}</p>
          <div
            className={`chat-answer max-w-[660px] ${roomy ? "text-lg" : ""}`}
          >
            {pending ? (
              <ChatMarkdown text={pending} />
            ) : (
              <p className="text-muted">{t.thinking}</p>
            )}
          </div>
        </div>
      ) : null}
      {error ? (
        <p role="alert" className="my-4 border-l-4 border-now py-1 pl-3">
          {t.error[error]}
        </p>
      ) : null}
    </div>
  );
}

function Composer({
  chat,
  context,
  short = false,
}: Props & { short?: boolean }) {
  const t = useTexts(askTexts);
  const [draft, setDraft] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);
  const id = useId();

  // Grow with the text, up to five lines.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "0";
    el.style.height = `${Math.min(el.scrollHeight, 150)}px`;
  }, [draft]);

  const submit = () => {
    const value = draft.trim();
    if (!value || chat.isStreaming) return;
    setDraft("");
    void chat.send(value, context);
  };

  return (
    <>
      <form
        className="flex border border-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label htmlFor={id} className="sr-only">
          {t.label}
        </label>
        <textarea
          ref={ref}
          id={id}
          rows={1}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.shiftKey) return;
            e.preventDefault();
            submit();
          }}
          placeholder={
            short ? t.placeholder : t.placeholderIn(context.location_name)
          }
          className="min-h-[52px] min-w-0 flex-1 resize-none bg-transparent px-4 py-3.5 leading-normal outline-none placeholder:text-muted lg:min-h-[62px] lg:px-5 lg:py-[19px]"
        />
        <button
          type={chat.isStreaming ? "button" : "submit"}
          onClick={chat.isStreaming ? chat.cancel : undefined}
          aria-label={chat.isStreaming ? t.stop : t.send}
          className="grid w-[52px] flex-none cursor-pointer place-items-center self-stretch bg-ink text-on-ink lg:w-16"
        >
          <Icon
            name={chat.isStreaming ? "Pause" : "ArrowUp"}
            className="size-[22px]"
          />
        </button>
      </form>
      {chat.messages.length > 0 ? (
        <button
          type="button"
          onClick={chat.reset}
          className="link mt-2 min-h-11 cursor-pointer text-sm"
        >
          {t.clear}
        </button>
      ) : null}
    </>
  );
}
