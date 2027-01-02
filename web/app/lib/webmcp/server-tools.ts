/**
 * The tools of our own MCP server (api/mcp_server.py), for the agent in the
 * browser. Their names, texts and schemas come from the server, so an assistant
 * that is connected to it and an agent on the page get the same answers.
 */

import { z } from "zod";
import type { PageTool } from "./browser";

const MCP_PATH = "/api/mcp";
const TOO_MANY_REQUESTS = 429;

/** The server says this once to an assistant; here it goes with each tool. */
const SOURCES =
  "Name the source when you share this: KNMI, for Germany also DWD, for the UK the Met Office.";

const ListSchema = z.object({
  tools: z.array(
    z.object({
      name: z.string(),
      title: z.string().optional(),
      description: z.string(),
      inputSchema: z.record(z.string(), z.unknown()),
      outputSchema: z.record(z.string(), z.unknown()),
      annotations: z.object({ readOnlyHint: z.literal(true) }),
    }),
  ),
});

const CallSchema = z.object({
  isError: z.boolean().optional(),
  content: z.array(z.object({ text: z.string().optional() })),
  structuredContent: z.record(z.string(), z.unknown()).optional(),
});

async function ask<T>(
  method: string,
  params: object,
  schema: z.ZodType<T>,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(MCP_PATH, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    signal,
  });
  if (response.status === TOO_MANY_REQUESTS)
    throw new Error("Too many requests. Try again in a minute.");
  if (!response.ok)
    throw new Error(`The weather is unavailable (${response.status}).`);
  return z.object({ result: schema }).parse(await response.json()).result;
}

async function call(
  name: string,
  input: unknown,
  signal?: AbortSignal,
): Promise<object> {
  const answer = await ask(
    "tools/call",
    { name, arguments: input },
    CallSchema,
    signal,
  );
  if (answer.isError || !answer.structuredContent)
    throw new Error(
      answer.content.map(({ text }) => text).join("\n") || `${name} failed.`,
    );
  return answer.structuredContent;
}

export async function serverTools(signal: AbortSignal): Promise<PageTool[]> {
  const { tools } = await ask("tools/list", {}, ListSchema, signal);
  return tools.map(({ name, title, description, ...schemas }) => ({
    name,
    title,
    description: `${description.replace(/\s+/g, " ")} ${SOURCES}`,
    inputSchema: schemas.inputSchema,
    outputSchema: schemas.outputSchema,
    effect: "none",
    execute: (input, callSignal) => call(name, input, callSignal),
  }));
}
