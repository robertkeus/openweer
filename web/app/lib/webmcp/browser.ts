/**
 * WebMCP: tools a page offers to the AI agent in the browser, on behalf of the
 * visitor. The draft moved from `document.modelContext`, which Chrome tries out
 * until version 166, to `window.toolManager`. This speaks both.
 * https://webmachinelearning.github.io/webmcp
 */

export interface PageTool {
  /** What both versions of the draft allow: letters, digits, "_", "-" and ".". */
  name: string;
  title?: string;
  description: string;
  /** JSON Schema. */
  inputSchema: object;
  outputSchema: object;
  /** "modifies": changes something on the page that is easily undone. */
  effect: "none" | "modifies";
  /** The answer holds text that others wrote, such as names in OpenStreetMap. */
  untrusted?: boolean;
  /** Input is not checked by the browser. A rejection's message is for the agent. */
  execute: (input: unknown, signal?: AbortSignal) => Promise<object>;
}

type Execute = (
  input: unknown,
  options?: { signal?: AbortSignal },
) => Promise<object>;

interface ToolManager {
  registerTool(tool: {
    name: string;
    naturalLanguageProperties: {
      title?: string;
      description: string;
      inputSchema: object;
      outputSchema: object;
      annotations: {
        effectHint: PageTool["effect"];
        outputTrustHint: "trusted" | "untrusted";
        audienceHint: "user";
      };
    };
    execute: Execute;
    signal: AbortSignal;
  }): Promise<void>;
  waitForToolsUntil?(ready: Promise<unknown>): void;
}

interface ModelContext {
  registerTool(
    tool: {
      name: string;
      title?: string;
      description: string;
      inputSchema: object;
      outputSchema: object;
      annotations: { readOnlyHint: boolean; untrustedContentHint: boolean };
      execute: Execute;
    },
    options: { signal: AbortSignal },
  ): Promise<void>;
  waitForToolsUntil?(ready: Promise<unknown>): void;
}

declare global {
  interface Window {
    readonly toolManager?: ToolManager;
  }
  interface Document {
    readonly modelContext?: ModelContext;
  }
}

function register(tool: PageTool, signal: AbortSignal): Promise<void> {
  const { name, title, description, inputSchema, outputSchema } = tool;
  const untrusted = tool.untrusted ?? false;
  const execute: Execute = (input, options) =>
    tool.execute(input, options?.signal);
  const words = {
    ...(title ? { title } : {}),
    description,
    inputSchema,
    outputSchema,
  };
  if (window.toolManager)
    return window.toolManager.registerTool({
      name,
      naturalLanguageProperties: {
        ...words,
        annotations: {
          effectHint: tool.effect,
          outputTrustHint: untrusted ? "untrusted" : "trusted",
          audienceHint: "user",
        },
      },
      execute,
      signal,
    });
  if (document.modelContext)
    return document.modelContext.registerTool(
      {
        name,
        ...words,
        annotations: {
          readOnlyHint: tool.effect === "none",
          untrustedContentHint: untrusted,
        },
        execute,
      },
      { signal },
    );
  return Promise.resolve();
}

/**
 * Offers tools until the returned function is called. `load` only runs in a
 * browser with WebMCP, so nobody else downloads anything for it.
 */
export function offerTools(
  load: (signal: AbortSignal) => Promise<readonly PageTool[]>,
): () => void {
  const browser = window.toolManager ?? document.modelContext;
  if (!browser) return () => {};
  const offer = new AbortController();
  const { signal } = offer;
  const ready = load(signal)
    .then((tools) => {
      if (signal.aborted) return;
      return Promise.all(tools.map((tool) => register(tool, signal)));
    })
    .catch((error: unknown) => {
      // Leaving the page rejects too. Otherwise the page works without tools.
      if (!signal.aborted) console.warn("WebMCP tools unavailable", error);
    });
  browser.waitForToolsUntil?.(ready);
  return () => offer.abort();
}
