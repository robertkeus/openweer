import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Frame, RainSample } from "~/lib/api";
import { Timeline } from "./Timeline";

const f = (id: string, kind: Frame["kind"], iso: string): Frame => ({
  id,
  ts: iso,
  kind,
  cadence_minutes: 5,
  max_zoom: 10,
});

const FRAMES: Frame[] = [
  f("a", "observed", "2026-05-03T06:25Z"),
  f("b", "observed", "2026-05-03T06:30Z"),
  f("c", "nowcast", "2026-05-03T06:35Z"),
];

const SAMPLES: RainSample[] = [
  { minutes_ahead: 0, mm_per_h: 0.4, valid_at: "2026-05-03T06:30Z" },
  { minutes_ahead: 5, mm_per_h: 1.2, valid_at: "2026-05-03T06:35Z" },
];

describe("Timeline", () => {
  it("renders a play button at rest", () => {
    render(
      <Timeline
        frames={FRAMES}
        currentIndex={1}
        isPlaying={false}
        onSeek={() => {}}
        onTogglePlay={() => {}}
      />,
    );
    expect(
      screen.getByRole("button", { name: /Speel af/ }),
    ).toBeInTheDocument();
  });

  it("opens with the cursor at nowIndex", () => {
    render(
      <Timeline
        frames={FRAMES}
        currentIndex={2}
        nowIndex={2}
        isPlaying={false}
        onSeek={() => {}}
        onTogglePlay={() => {}}
      />,
    );
    expect(screen.getByRole("slider")).toHaveValue("2");
  });

  it("calls onSeek when the slider is dragged", () => {
    const onSeek = vi.fn();
    render(
      <Timeline
        frames={FRAMES}
        currentIndex={0}
        isPlaying={false}
        onSeek={onSeek}
        onTogglePlay={() => {}}
      />,
    );
    const slider = screen.getByRole("slider");
    fireEvent.change(slider, { target: { value: "2" } });
    expect(onSeek).toHaveBeenCalledWith(2);
  });

  it("calls onTogglePlay when the play button is clicked", async () => {
    const onTogglePlay = vi.fn();
    const user = userEvent.setup();
    render(
      <Timeline
        frames={FRAMES}
        currentIndex={1}
        isPlaying={false}
        onSeek={() => {}}
        onTogglePlay={onTogglePlay}
      />,
    );
    await user.click(screen.getByRole("button", { name: /Speel af/ }));
    expect(onTogglePlay).toHaveBeenCalledOnce();
  });

  it("toggles play with the space-bar shortcut while focused", () => {
    const onTogglePlay = vi.fn();
    render(
      <Timeline
        frames={FRAMES}
        currentIndex={1}
        isPlaying={false}
        onSeek={() => {}}
        onTogglePlay={onTogglePlay}
      />,
    );
    fireEvent.keyDown(screen.getByRole("slider"), { key: " " });
    expect(onTogglePlay).toHaveBeenCalledOnce();
  });

  it("shows pause label when playing", () => {
    render(
      <Timeline
        frames={FRAMES}
        currentIndex={0}
        isPlaying={true}
        onSeek={() => {}}
        onTogglePlay={() => {}}
      />,
    );
    expect(screen.getByRole("button", { name: /Pauzeer/ })).toBeInTheDocument();
  });

  it("renders nothing when there are no frames", () => {
    const { container } = render(
      <Timeline
        frames={[]}
        currentIndex={0}
        isPlaying={false}
        onSeek={() => {}}
        onTogglePlay={() => {}}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("exposes the current frame's time as the slider's aria-valuetext", () => {
    render(
      <Timeline
        frames={FRAMES}
        currentIndex={1}
        nowIndex={1}
        isPlaying={false}
        onSeek={() => {}}
        onTogglePlay={() => {}}
      />,
    );
    // 06:30 UTC == 08:30 Europe/Amsterdam (CEST in May)
    const valueText = screen.getByRole("slider").getAttribute("aria-valuetext");
    expect(valueText).toContain("08:30");
  });

  it("draws one column per frame, in the class of its own rain", () => {
    render(
      <Timeline
        frames={FRAMES}
        currentIndex={1}
        nowIndex={1}
        isPlaying={false}
        rainSamples={SAMPLES}
        onSeek={() => {}}
        onTogglePlay={() => {}}
      />,
    );
    const levels = screen
      .getAllByTestId("rain-column")
      .map((c) => c.dataset.level);
    // No sample for 06:25; 0.4 mm/h is class 1, 1.2 mm/h is class 3.
    expect(levels).toEqual(["none", "1", "3"]);
  });

  it("tells screen readers the time, the distance from now and the rain", () => {
    render(
      <Timeline
        frames={FRAMES}
        currentIndex={2}
        nowIndex={1}
        isPlaying={false}
        rainSamples={SAMPLES}
        onSeek={() => {}}
        onTogglePlay={() => {}}
      />,
    );
    expect(screen.getByRole("slider")).toHaveAttribute(
      "aria-valuetext",
      "08:35, over 5 minuten, 1,2 mm per uur, verwachting",
    );
  });

  it("handles empty rain-sample arrays without crashing", () => {
    render(
      <Timeline
        frames={FRAMES}
        currentIndex={1}
        nowIndex={1}
        isPlaying={false}
        rainSamples={[]}
        onSeek={() => {}}
        onTogglePlay={() => {}}
      />,
    );
    expect(screen.getByRole("slider")).toBeInTheDocument();
  });

  it("omits the horizon picker unless both horizon props are passed", () => {
    render(
      <Timeline
        frames={FRAMES}
        currentIndex={0}
        nowIndex={0}
        isPlaying={false}
        onSeek={() => {}}
        onTogglePlay={() => {}}
      />,
    );
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });

  it("changes the horizon from the wide and from the phone picker", async () => {
    const onHorizonChange = vi.fn();
    const user = userEvent.setup();
    render(
      <Timeline
        frames={FRAMES}
        currentIndex={0}
        nowIndex={0}
        isPlaying={false}
        horizonHours={2}
        onHorizonChange={onHorizonChange}
        onSeek={() => {}}
        onTogglePlay={() => {}}
      />,
    );
    await user.click(screen.getByRole("radio", { name: "6 uur vooruit" }));
    expect(onHorizonChange).toHaveBeenLastCalledWith(6);
    await user.selectOptions(screen.getByRole("combobox"), "12");
    expect(onHorizonChange).toHaveBeenLastCalledWith(12);
  });
});
