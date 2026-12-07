// specs/003 T037 — runs the SC-003 eval set against Claude: `pnpm --filter @newbrush/mcp eval`.
// Needs Anthropic credentials (ANTHROPIC_API_KEY, or any credential the SDK resolves). Options (environment):
//   NB_EVAL_MODEL (default claude-opus-5-5), NB_EVAL_EFFORT (default medium), NB_EVAL_ONLY (comma-separated ids),
//   NB_EVAL_CONCURRENCY (default 5), NB_EVAL_MIN (default 0.9: exit 1 below it).
// Writes results/<date>-<model>.json, appends a line to results/history.jsonl, and prints a Markdown summary (also to
// the GitHub job summary when running in Actions).
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { SERVER_VERSION } from "../../src/manifest.ts";
import { createServer } from "../../src/server.ts";
import {
  type EvalRequest,
  type EvalResult,
  evaluateRequest,
  type ModelTurn,
  report,
  summarize,
  toClaudeTools,
} from "./harness.ts";

const here = (path: string) => new URL(path, import.meta.url);
const env = process.env;
const model = env.NB_EVAL_MODEL ?? "claude-opus-5-5";
const effort = (env.NB_EVAL_EFFORT ?? "medium") as "low" | "medium" | "high" | "xhigh" | "max";
const concurrency = Number(env.NB_EVAL_CONCURRENCY ?? 5);
const min = Number(env.NB_EVAL_MIN ?? 0.9);
const only = env.NB_EVAL_ONLY?.split(",").map((s) => s.trim());

const all = JSON.parse(readFileSync(here("./requests.json"), "utf8")) as EvalRequest[];
const requests = only ? all.filter((r) => only.includes(r.id)) : all;

const anthropic = new Anthropic();
const turn: ModelTurn = ({ system, messages, tools }) =>
  anthropic.beta.messages.create({
    model,
    max_tokens: 16000,
    system,
    messages,
    tools,
    output_config: { effort },
    // A safety decline is re-run on a fallback model inside the same call, so it does not count as a newBrush failure.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
  });

async function connect(): Promise<Client> {
  const [serverSide, clientSide] = InMemoryTransport.createLinkedPair();
  await createServer().connect(serverSide);
  const client = new Client({ name: "newbrush-evals", version: SERVER_VERSION });
  await client.connect(clientSide);
  return client;
}

const results: EvalResult[] = [];
let next = 0;
await Promise.all(
  Array.from({ length: Math.min(concurrency, requests.length) }, async () => {
    // One MCP session per worker, as one agent would have.
    const mcp = await connect();
    const tools = toClaudeTools((await mcp.listTools()).tools);
    while (next < requests.length) {
      const request = requests[next++] as EvalRequest;
      const r = await evaluateRequest(request, mcp, tools, turn);
      results.push(r);
      const mark = r.firstBuildPage?.valid ? "✓" : "✗";
      process.stderr.write(
        `${mark} ${r.id} (${r.toolCalls.join(" → ") || "no tools"})${r.error ? ` ${r.error}` : ""}\n`,
      );
    }
    await mcp.close();
  }),
);
results.sort(
  (a, b) => requests.findIndex((r) => r.id === a.id) - requests.findIndex((r) => r.id === b.id),
);

const summary = summarize(results);
const markdown = report(
  summary,
  model,
  results.filter((r) => !r.firstBuildPage?.valid),
);
const date = new Date().toISOString().slice(0, 10);
const file = here(`./results/${date}-${model}${only ? "-partial" : ""}.json`);
writeFileSync(
  file,
  `${JSON.stringify({ date, model, effort, version: SERVER_VERSION, summary, results }, null, 2)}\n`,
);
if (!only)
  appendFileSync(
    here("./results/history.jsonl"),
    `${JSON.stringify({ date, model, effort, version: SERVER_VERSION, valid: summary.valid, total: summary.total, rate: Number(summary.rate.toFixed(3)) })}\n`,
  );
process.stdout.write(markdown);
if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, markdown);
if (summary.rate < min) process.exit(1);
