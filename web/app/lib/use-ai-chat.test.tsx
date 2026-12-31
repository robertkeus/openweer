import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LanguageContext } from "~/i18n/LanguageContext";
import type { Lang } from "~/i18n/languages";
import { askTexts } from "~/i18n/texts/ask";
import { buildContext } from "./ai-chat";
import { chatErrorOf, useAiChat } from "./use-ai-chat";

afterEach(() => vi.unstubAllGlobals());

async function ask(lang: Lang, reply: Response) {
  const fetched = vi.fn(async (_url: string, _init: RequestInit) => reply);
  vi.stubGlobal("fetch", fetched);
  const { result } = renderHook(() => useAiChat(), {
    wrapper: ({ children }) => (
      <LanguageContext value={lang}>{children}</LanguageContext>
    ),
  });
  const context = buildContext({
    location: { name: "Bonn", lat: 50.73, lon: 7.1 },
    rain: null,
    cursorFrame: undefined,
    language: lang,
  });
  await act(() => result.current.send("Regen?", context));
  await waitFor(() => expect(result.current.isStreaming).toBe(false));
  return {
    chat: result.current,
    sent: JSON.parse(String(fetched.mock.calls[0][1].body)),
  };
}

const answer = () =>
  new Response('data: {"choices":[{"delta":{"content":"Nein."}}]}\n\n');

describe("useAiChat", () => {
  it("asks for an answer in the language of the page", async () => {
    const { chat, sent } = await ask("de", answer());
    expect(sent.context.language).toBe("de");
    expect(sent.messages[0].content).toBe("Regen?");
    expect(chat.messages.map((m) => m.content)).toEqual(["Regen?", "Nein."]);
  });

  it("knows why there is no answer", async () => {
    const { chat } = await ask("fr", new Response(null, { status: 503 }));
    expect(chat.error).toBe("notConfigured");
  });
});

describe("chatErrorOf", () => {
  it("recognises the API's Dutch texts", () => {
    expect(chatErrorOf(askTexts.nl.error.busy)).toBe("busy");
    expect(chatErrorOf("Iets nieuws")).toBe("failed");
  });
});
