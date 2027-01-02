import { afterEach, describe, expect, it, vi } from "vitest";
import { serverTools } from "./server-tools";

const LIST = {
  tools: [
    {
      name: "get_rain",
      title: "Rain at a place",
      description: "Rain at a place:\nevery 5 minutes.",
      inputSchema: { type: "object", required: ["lat", "lon"] },
      outputSchema: { type: "object" },
      annotations: { readOnlyHint: true },
    },
  ],
};

/** Our MCP server: lists one tool, and answers a call with `answer`. */
function serve(answer: Response) {
  const fetched = vi.fn(async (_path: string, init: RequestInit) =>
    JSON.parse(String(init.body)).method === "tools/list"
      ? Response.json({ jsonrpc: "2.0", id: 1, result: LIST })
      : answer,
  );
  vi.stubGlobal("fetch", fetched);
  return fetched;
}

const result = (value: object) =>
  Response.json({ jsonrpc: "2.0", id: 1, result: value });
const load = () => serverTools(new AbortController().signal);

afterEach(() => vi.unstubAllGlobals());

describe("serverTools", () => {
  it("takes over what the server says about a tool, plus the source", async () => {
    serve(result({}));
    const [tool] = await load();
    expect(tool).toMatchObject({
      name: "get_rain",
      title: "Rain at a place",
      inputSchema: LIST.tools[0].inputSchema,
      effect: "none",
    });
    expect(tool.description).toMatch(
      /^Rain at a place: every 5 minutes\. Name/,
    );
  });

  it("passes a call on and returns the data", async () => {
    const fetched = serve(
      result({ content: [{ text: "…" }], structuredContent: { later: [] } }),
    );
    const [tool] = await load();
    expect(await tool.execute({ lat: 52, lon: 5 })).toEqual({ later: [] });
    expect(JSON.parse(String(fetched.mock.calls[1][1].body))).toMatchObject({
      method: "tools/call",
      params: { name: "get_rain", arguments: { lat: 52, lon: 5 } },
    });
  });

  it("tells the agent what went wrong", async () => {
    serve(result({ isError: true, content: [{ text: "Outside the area" }] }));
    const [tool] = await load();
    await expect(tool.execute({})).rejects.toThrow("Outside the area");
  });

  it("asks an agent that is too fast to wait", async () => {
    serve(new Response(null, { status: 429 }));
    const [tool] = await load();
    await expect(tool.execute({})).rejects.toThrow("Try again in a minute");
  });
});
