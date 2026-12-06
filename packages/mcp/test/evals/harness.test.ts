import type Anthropic from "@anthropic-ai/sdk";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { beforeAll, describe, expect, it } from "vitest";
import { createServer } from "../../src/server.ts";
import {
  type EvalResult,
  evaluateRequest,
  type ModelTurn,
  report,
  summarize,
  toClaudeTools,
} from "./harness.ts";
import requests from "./requests.json" with { type: "json" };

// specs/003 T037 — the eval harness, offline: a scripted model drives the real MCP server, and we check the loop and
// first-call scoring. The live run against Claude is `pnpm --filter @newbrush/mcp eval`.

type Block = Anthropic.Beta.BetaContentBlock;
let mcp: Client;
let tools: ReturnType<typeof toClaudeTools>;

beforeAll(async () => {
  const [a, b] = InMemoryTransport.createLinkedPair();
  await createServer().connect(a);
  mcp = new Client({ name: "evals-test", version: "0" });
  await mcp.connect(b);
  tools = toClaudeTools((await mcp.listTools()).tools);
});

let id = 0;
const call = (name: string, input: unknown): Block =>
  ({ type: "tool_use", id: `t${++id}`, name, input }) as Block;
const message = (content: Block[], stop: "tool_use" | "end_turn" = "tool_use") =>
  ({
    content,
    stop_reason: stop,
    usage: { input_tokens: 100, output_tokens: 10 },
  }) as unknown as Anthropic.Beta.BetaMessage;
/** A model that replays a script of turns, recording what it was sent. */
function scripted(turns: Anthropic.Beta.BetaMessage[]) {
  const seen: Parameters<ModelTurn>[0][] = [];
  const turn: ModelTurn = async (input) => {
    seen.push(structuredClone(input));
    const next = turns.shift();
    if (!next) throw new Error("script ended");
    return next;
  };
  return { turn, seen };
}

const hero = { type: "hero", props: { title: "Hi" } };

describe("eval harness", () => {
  it("has 50 requests with unique ids, naming no other framework", () => {
    expect(requests).toHaveLength(50);
    expect(new Set(requests.map((r) => r.id)).size).toBe(50);
    expect(JSON.stringify(requests)).not.toMatch(/bootstrap|tailwind/i);
  });

  it("offers every newBrush tool, with its JSON Schema, plus read_resource", () => {
    expect(tools.map((t) => t.name)).toContain("build_page");
    expect(tools.map((t) => t.name)).toContain("read_resource");
    const build = tools.find((t) => t.name === "build_page");
    expect(build?.input_schema).toMatchObject({
      type: "object",
      properties: { sections: expect.any(Object) },
    });
  });

  it("scores a valid first build_page, after reading a resource and searching", async () => {
    const { turn, seen } = scripted([
      message([
        call("read_resource", { uri: "newbrush://sections/hero" }),
        call("search", { query: "pricing" }),
      ]),
      message([call("build_page", { title: "Page", sections: [hero] })]),
    ]);
    const r = await evaluateRequest({ id: "ok", prompt: "a page" }, mcp, tools, turn);
    expect(r.firstBuildPage).toEqual({ valid: true, sections: ["hero"] });
    expect(r.toolCalls).toEqual(["read_resource", "search", "build_page"]);
    expect(r.turns).toBe(2);
    // The second turn carried both tool results back, the resource as text.
    const results = seen[1]?.messages.at(-1)?.content as Anthropic.Beta.BetaToolResultBlockParam[];
    expect(results).toHaveLength(2);
    expect(String(results[0]?.content)).toContain('"name": "hero"');
  });

  it("scores only the first build_page: a schema error then a fix is a failure", async () => {
    const { turn } = scripted([
      message([call("build_page", { title: "Page", sections: [{ type: "heroo", props: {} }] })]),
      message([call("build_page", { title: "Page", sections: [hero] })]),
    ]);
    const r = await evaluateRequest({ id: "bad", prompt: "a page" }, mcp, tools, turn);
    expect(r.firstBuildPage).toMatchObject({ valid: false, code: "NB_UNKNOWN_SECTION" });
    expect(r.turns).toBe(1); // stopped at the first build_page
  });

  it("counts an agent that never calls build_page, and harness errors", async () => {
    const none = await evaluateRequest(
      { id: "none", prompt: "a page" },
      mcp,
      tools,
      scripted([
        message(
          [{ type: "text", text: "Here is some HTML", citations: null } as Block],
          "end_turn",
        ),
      ]).turn,
    );
    expect(none.firstBuildPage).toBeNull();
    expect(none.stopReason).toBe("end_turn");
    const broken = await evaluateRequest(
      { id: "broken", prompt: "x" },
      mcp,
      tools,
      scripted([]).turn,
    );
    expect(broken.error).toContain("script ended");

    const ok = {
      id: "ok",
      firstBuildPage: { valid: true },
      toolCalls: ["search", "build_page"],
      turns: 2,
    } as EvalResult;
    const failed = {
      id: "bad",
      firstBuildPage: { valid: false, code: "NB_SCHEMA_INVALID" },
      toolCalls: ["build_page"],
      turns: 1,
    } as EvalResult;
    const summary = summarize(
      [ok, failed, none, broken].map((r) => Object.assign({ inputTokens: 0, outputTokens: 0 }, r)),
    );
    expect(summary).toMatchObject({
      total: 4,
      valid: 1,
      rate: 0.25,
      failures: { NB_SCHEMA_INVALID: 1, NB_NO_BUILD_PAGE: 1, NB_HARNESS_ERROR: 1 },
      avgToolCallsBefore: 0.25,
    });
    const md = report(summary, "test-model", [failed, none, broken]);
    expect(md).toContain("1/4 valid");
    expect(md).toContain("| none | no build_page call (stop: end_turn");
  });
});
