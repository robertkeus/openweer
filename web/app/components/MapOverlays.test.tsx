import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MapMoment, MapPlayer } from "./MapOverlays";

describe("MapPlayer", () => {
  it("plays, and changes how far ahead", async () => {
    const onTogglePlay = vi.fn();
    const onHorizonChange = vi.fn();
    render(
      <MapPlayer
        isPlaying={false}
        onTogglePlay={onTogglePlay}
        horizonHours={2}
        onHorizonChange={onHorizonChange}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Speel af" }));
    expect(onTogglePlay).toHaveBeenCalledOnce();
    await userEvent.selectOptions(
      screen.getByRole("combobox", { name: "Hoe ver vooruit" }),
      "12",
    );
    expect(onHorizonChange).toHaveBeenCalledWith(12);
  });

  it("offers to pause while playing", () => {
    render(
      <MapPlayer
        isPlaying
        onTogglePlay={() => {}}
        horizonHours={2}
        onHorizonChange={() => {}}
      />,
    );
    expect(screen.getByRole("button", { name: "Pauzeer" })).toBeInTheDocument();
  });
});

describe("MapMoment", () => {
  it("says which moment the map shows, and where it comes from", () => {
    render(<MapMoment now text="Nu, 14:20" kind="Radarmeting" />);
    expect(screen.getByText("Nu, 14:20")).toBeInTheDocument();
    expect(screen.getByText("Radarmeting")).toBeInTheDocument();
  });
});
