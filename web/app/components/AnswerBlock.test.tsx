import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { RainSample } from "~/lib/api";
import { AnswerBlock, AnswerUnavailable } from "./AnswerBlock";

const NOW = Date.UTC(2027, 6, 20, 12, 20);
const samples: RainSample[] = Array.from({ length: 25 }, (_, i) => ({
  minutes_ahead: i * 5,
  mm_per_h: i >= 5 && i < 14 ? 2 : 0,
  valid_at: new Date(NOW + i * 300_000).toISOString(),
}));

describe("AnswerBlock", () => {
  it("opens the page with the answer as its heading", () => {
    render(<AnswerBlock samples={samples} cursor={null} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Droog tot 14:45.",
    );
    expect(screen.getByText("Nu, dinsdag 20 juli 14:20")).toBeInTheDocument();
  });

  it("rewrites the headline for the moment under the cursor", () => {
    render(<AnswerBlock samples={samples} cursor={samples[8]} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Matige bui, 2,0 mm/u.",
    );
    expect(screen.getByText("Over 40 minuten, 15:00")).toBeInTheDocument();
  });
});

describe("AnswerBlock without data for that hour", () => {
  it("does not repeat the answer for now", () => {
    render(
      <AnswerBlock
        samples={samples}
        cursor={null}
        unknown={{ minutes: 300, iso: "2027-07-20T17:20:00Z" }}
      />,
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Hier nog onbekend.",
    );
    expect(screen.getByText("Over 5 uur, 19:20")).toBeInTheDocument();
  });
});

describe("AnswerUnavailable", () => {
  it("says since when, and lets you retry", async () => {
    const onRetry = vi.fn();
    render(
      <AnswerUnavailable since="2027-07-20T11:55:00Z" onRetry={onRetry} />,
    );
    expect(
      screen.getByText("Geen nieuw radarbeeld sinds 13:55"),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /opnieuw/ }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
