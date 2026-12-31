import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { askTexts } from "~/i18n/texts/ask";
import { buildContext } from "~/lib/ai-chat";
import type { useAiChat } from "~/lib/use-ai-chat";
import { AskPanel } from "./Ask";

const context = buildContext({
  location: { name: "Utrecht", lat: 52.09, lon: 5.12 },
  rain: null,
  cursorFrame: undefined,
  language: "nl",
});
const chatWith = (
  over: Partial<ReturnType<typeof useAiChat>> = {},
): ReturnType<typeof useAiChat> => ({
  messages: [],
  pending: null,
  error: null,
  isStreaming: false,
  send: vi.fn(async () => {}),
  cancel: vi.fn(),
  reset: vi.fn(),
  ...over,
});

describe("AskPanel", () => {
  it("sends a starter's full prompt but shows its short label", async () => {
    const chat = chatWith();
    render(<AskPanel chat={chat} context={context} />);
    const [starter] = askTexts.nl.starters;
    await userEvent.click(screen.getByRole("button", { name: starter.label }));
    expect(chat.send).toHaveBeenCalledWith(
      starter.prompt,
      context,
      starter.label,
    );
  });

  it("sends a typed question with Enter and clears the field", async () => {
    const chat = chatWith();
    render(<AskPanel chat={chat} context={context} />);
    const field = screen.getByLabelText("Stel een vraag aan de AI");
    await userEvent.type(field, "Heb ik een paraplu nodig?{Enter}");
    expect(chat.send).toHaveBeenCalledWith(
      "Heb ik een paraplu nodig?",
      context,
    );
    expect(field).toHaveValue("");
  });

  it("can stop an answer, and announces errors", async () => {
    const chat = chatWith({
      isStreaming: true,
      pending: "Ja",
      error: "lost",
    });
    render(<AskPanel chat={chat} context={context} />);
    await userEvent.click(
      screen.getByRole("button", { name: "Stop het antwoord" }),
    );
    expect(chat.cancel).toHaveBeenCalledOnce();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "De verbinding met de AI viel weg.",
    );
  });
});
