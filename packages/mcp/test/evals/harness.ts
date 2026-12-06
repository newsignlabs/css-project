// specs/003 T037 (SC-003) — the eval harness: an LLM agent gets the newBrush MCP tools and a natural-language website
// request, and we score its FIRST build_page call (valid = no tool error and output matching BuildPageOutput). The
// model is injected (`ModelTurn`), so the loop and the scoring are tested offline with a scripted model.
import type Anthropic from "@anthropic-ai/sdk";
import type { Client } from "@modelcontextprotocol/sdk/client/index.js";
import type { CallToolResult, Tool } from "@modelcontextprotocol/sdk/types.js";
import { BuildPageOutput } from "../../src/schemas/index.ts";

type Message = Anthropic.Beta.BetaMessage;
type MessageParam = Anthropic.Beta.BetaMessageParam;
type ClaudeTool = Anthropic.Beta.BetaTool;

export interface EvalRequest {
  id: string;
  prompt: string;
}

/** One model turn: the conversation so far and the tools in, the assistant message out. */
export type ModelTurn = (input: {
  system: string;
  messages: MessageParam[];
  tools: ClaudeTool[];
}) => Promise<Message>;

export interface EvalResult {
  id: string;
  /** The first build_page call's outcome; null when the agent never called build_page. */
  firstBuildPage: { valid: boolean; code?: string; message?: string; sections?: string[] } | null;
  /** Every tool called, in order, up to and including the first build_page. */
  toolCalls: string[];
  turns: number;
  stopReason: string | null;
  inputTokens: number;
  outputTokens: number;
  ms: number;
  /** A harness or API failure (not a newBrush result). */
  error?: string;
}

export interface Summary {
  total: number;
  valid: number;
  rate: number;
  /** Failures of the first build_page call, by NB_* code (or NB_NO_BUILD_PAGE / NB_HARNESS_ERROR). */
  failures: Record<string, number>;
  avgToolCallsBefore: number;
  avgTurns: number;
  inputTokens: number;
  outputTokens: number;
}

export const SYSTEM = `You build web pages with the newBrush CSS framework, using only the newBrush MCP tools.
When asked for a page, call build_page once you know which sections and props to use. Before that you may use the
other tools (search, get_component, get_tokens, create_theme) or read_resource on newbrush:// URIs, such as
newbrush://sections/hero, for each section's variants and props.`;

/** Lets the agent read newbrush:// resources, as MCP clients do. Not a newBrush tool: the harness answers it. */
export const READ_RESOURCE: ClaudeTool = {
  name: "read_resource",
  description:
    "Read an MCP resource from the newBrush server, e.g. newbrush://sections/hero (a section's variants, props schema and example) or newbrush://manifest.",
  input_schema: {
    type: "object",
    properties: { uri: { type: "string", description: "A newbrush:// URI" } },
    required: ["uri"],
    additionalProperties: false,
  },
};

/** MCP tool definitions as Claude tools (the same name, description and JSON Schema). */
export function toClaudeTools(tools: Tool[]): ClaudeTool[] {
  return [
    ...tools.map((t) => ({
      name: t.name,
      description: t.description ?? t.title ?? t.name,
      input_schema: t.inputSchema as ClaudeTool["input_schema"],
    })),
    READ_RESOURCE,
  ];
}

const textOf = (r: CallToolResult) =>
  r.content
    .map((c) => (c.type === "text" ? c.text : `[${c.type}]`))
    .join("\n")
    .slice(0, 20_000);

/** Runs one request until the first build_page call (or the agent stops, or maxTurns). */
export async function evaluateRequest(
  request: EvalRequest,
  mcp: Client,
  tools: ClaudeTool[],
  turn: ModelTurn,
  { maxTurns = 8 }: { maxTurns?: number } = {},
): Promise<EvalResult> {
  const start = performance.now();
  const result: EvalResult = {
    id: request.id,
    firstBuildPage: null,
    toolCalls: [],
    turns: 0,
    stopReason: null,
    inputTokens: 0,
    outputTokens: 0,
    ms: 0,
  };
  const messages: MessageParam[] = [{ role: "user", content: request.prompt }];
  try {
    while (result.turns < maxTurns) {
      const response = await turn({ system: SYSTEM, messages, tools });
      result.turns++;
      result.stopReason = response.stop_reason;
      result.inputTokens += response.usage.input_tokens;
      result.outputTokens += response.usage.output_tokens;
      const calls = response.content.filter(
        (b): b is Anthropic.Beta.BetaToolUseBlock => b.type === "tool_use",
      );
      if (response.stop_reason !== "tool_use" || !calls.length) break;
      messages.push({ role: "assistant", content: response.content });
      const results: Anthropic.Beta.BetaToolResultBlockParam[] = [];
      for (const call of calls) {
        result.toolCalls.push(call.name);
        if (call.name === READ_RESOURCE.name) {
          const uri = String((call.input as { uri?: unknown }).uri ?? "");
          try {
            const read = await mcp.readResource({ uri });
            const text = read.contents.map((c) => ("text" in c ? c.text : "[binary]")).join("\n");
            results.push({
              type: "tool_result",
              tool_use_id: call.id,
              content: text.slice(0, 20_000),
            });
          } catch (e) {
            results.push({
              type: "tool_result",
              tool_use_id: call.id,
              content: String(e),
              is_error: true,
            });
          }
          continue;
        }
        const r = (await mcp.callTool({
          name: call.name,
          arguments: call.input as Record<string, unknown>,
        })) as CallToolResult;
        if (call.name === "build_page") {
          const parsed = r.isError ? undefined : BuildPageOutput.safeParse(r.structuredContent);
          const diagnostic = (r._meta?.["newbrush/error"] ?? undefined) as
            | { code?: string; message?: string }
            | undefined;
          result.firstBuildPage = parsed?.success
            ? { valid: true, sections: parsed.data.sections.map((s) => s.type) }
            : {
                valid: false,
                code: diagnostic?.code ?? "NB_OUTPUT_INVALID",
                message: diagnostic?.message ?? textOf(r).slice(0, 500),
              };
          // Only the first build_page call is scored: stop here.
          result.ms = performance.now() - start;
          return result;
        }
        results.push({
          type: "tool_result",
          tool_use_id: call.id,
          content: textOf(r),
          ...(r.isError ? { is_error: true } : {}),
        });
      }
      messages.push({ role: "user", content: results });
    }
  } catch (e) {
    result.error = e instanceof Error ? `${e.name}: ${e.message}` : String(e);
  }
  result.ms = performance.now() - start;
  return result;
}

export function summarize(results: EvalResult[]): Summary {
  const failures: Record<string, number> = {};
  let valid = 0;
  for (const r of results) {
    if (r.firstBuildPage?.valid) {
      valid++;
      continue;
    }
    const code = r.error ? "NB_HARNESS_ERROR" : (r.firstBuildPage?.code ?? "NB_NO_BUILD_PAGE");
    failures[code] = (failures[code] ?? 0) + 1;
  }
  const n = results.length || 1;
  const before = results.reduce(
    (s, r) => s + Math.max(0, r.toolCalls.length - (r.firstBuildPage ? 1 : 0)),
    0,
  );
  return {
    total: results.length,
    valid,
    rate: valid / n,
    failures,
    avgToolCallsBefore: before / n,
    avgTurns: results.reduce((s, r) => s + r.turns, 0) / n,
    inputTokens: results.reduce((s, r) => s + r.inputTokens, 0),
    outputTokens: results.reduce((s, r) => s + r.outputTokens, 0),
  };
}

/** Markdown for the console and the GitHub job summary. */
export function report(summary: Summary, model: string, failed: EvalResult[]): string {
  const lines = [
    `### newBrush MCP evals (SC-003) — ${model}`,
    "",
    `**${summary.valid}/${summary.total} valid on the first build_page call (${(summary.rate * 100).toFixed(0)} %; target ≥ 90 %).**`,
    "",
    `Average ${summary.avgToolCallsBefore.toFixed(1)} tool calls before build_page, ${summary.avgTurns.toFixed(1)} turns; ${summary.inputTokens} input and ${summary.outputTokens} output tokens.`,
  ];
  if (failed.length) {
    lines.push("", "| request | outcome |", "| --- | --- |");
    for (const r of failed) {
      const outcome = r.error
        ? `harness error: ${r.error}`
        : r.firstBuildPage
          ? `${r.firstBuildPage.code}: ${(r.firstBuildPage.message ?? "").replace(/\s+/g, " ").slice(0, 160)}`
          : `no build_page call (stop: ${r.stopReason}, tools: ${r.toolCalls.join(", ") || "none"})`;
      lines.push(`| ${r.id} | ${outcome.replace(/\|/g, "\\|")} |`);
    }
  }
  return `${lines.join("\n")}\n`;
}
