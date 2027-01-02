import { afterEach, describe, expect, it, vi } from "vitest";
import { offerTools, type PageTool } from "./browser";

const tool: PageTool = {
  name: "get_rain",
  description: "Rain",
  inputSchema: { type: "object" },
  outputSchema: { type: "object" },
  effect: "none",
  untrusted: true,
  execute: async (input) => ({ input }),
};

const browserWith = (host: object, key: string, value: unknown) =>
  Object.defineProperty(host, key, { value, configurable: true });

const fakeBrowser = () => ({
  registerTool: vi.fn(async (..._args: unknown[]) => {}),
  waitForToolsUntil: vi.fn(),
});

afterEach(() => {
  Reflect.deleteProperty(window, "toolManager");
  Reflect.deleteProperty(document, "modelContext");
  vi.restoreAllMocks();
});

describe("offerTools", () => {
  it("loads nothing in a browser without WebMCP", () => {
    const load = vi.fn(async () => [tool]);
    offerTools(load)();
    expect(load).not.toHaveBeenCalled();
  });

  it("speaks Chrome's trial version and stops when asked", async () => {
    const chrome = fakeBrowser();
    browserWith(document, "modelContext", chrome);
    const stop = offerTools(async () => [tool]);
    await vi.waitFor(() => expect(chrome.registerTool).toHaveBeenCalled());
    const [offered, options] = chrome.registerTool.mock.calls[0] as [
      { execute: PageTool["execute"] },
      { signal: AbortSignal },
    ];
    expect(offered).toMatchObject({
      name: "get_rain",
      annotations: { readOnlyHint: true, untrustedContentHint: true },
    });
    expect(await offered.execute({ lat: 52 })).toEqual({ input: { lat: 52 } });
    expect(chrome.waitForToolsUntil).toHaveBeenCalledOnce();
    stop();
    expect(options.signal.aborted).toBe(true);
  });

  it("prefers the current draft", async () => {
    const draft = fakeBrowser();
    const trial = fakeBrowser();
    browserWith(window, "toolManager", draft);
    browserWith(document, "modelContext", trial);
    offerTools(async () => [tool]);
    await vi.waitFor(() => expect(draft.registerTool).toHaveBeenCalled());
    expect(draft.registerTool.mock.calls[0][0]).toMatchObject({
      name: "get_rain",
      signal: expect.any(AbortSignal),
      naturalLanguageProperties: {
        description: "Rain",
        annotations: { effectHint: "none", outputTrustHint: "untrusted" },
      },
    });
    expect(trial.registerTool).not.toHaveBeenCalled();
  });

  it("offers nothing when the page closed while loading", async () => {
    const chrome = fakeBrowser();
    browserWith(document, "modelContext", chrome);
    offerTools(async () => [tool])();
    await chrome.waitForToolsUntil.mock.calls[0][0];
    expect(chrome.registerTool).not.toHaveBeenCalled();
  });

  it("leaves the page alone when the tools can't be loaded", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    browserWith(document, "modelContext", fakeBrowser());
    offerTools(() => Promise.reject(new Error("down")));
    await vi.waitFor(() => expect(warn).toHaveBeenCalledOnce());
  });
});
