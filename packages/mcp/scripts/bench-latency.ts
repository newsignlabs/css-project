// specs/003 T038 (SC-001) — latency of the built server over stdio, as an MCP client sees it: cold start (spawn to
// initialize), then p50/p95/max per tool after a warm-up. Fails when a p95 or the cold start misses its target.
// NB_BENCH_FACTOR scales the targets (default 1); NB_BENCH_OUT writes the numbers as JSON; in GitHub Actions the table
// also goes to the job summary.
import { appendFileSync, writeFileSync } from "node:fs";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { BLUEPRINTS } from "../src/blueprints/index.ts";

const bin = new URL("../dist/index.js", import.meta.url).pathname;
const factor = Number(process.env.NB_BENCH_FACTOR ?? 1);

/** SC-001 targets in milliseconds (p95, and the median cold start). */
const TARGETS: Record<string, number> = { "cold start": 300, generate_css: 30, build_page: 150 };

async function connect(): Promise<{ client: Client; ms: number }> {
  const client = new Client({ name: "newbrush-bench", version: "0.0.0" });
  const start = performance.now();
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [bin] }));
  return { client, ms: performance.now() - start };
}

const quantile = (sorted: number[], q: number) =>
  sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))] ?? 0;
const stats = (times: number[]) => {
  const sorted = [...times].sort((a, b) => a - b);
  return {
    n: sorted.length,
    p50: quantile(sorted, 0.5),
    p95: quantile(sorted, 0.95),
    max: sorted.at(-1) ?? 0,
  };
};

/** A typical landing page: six sections from the blueprint examples. */
const landing = {
  title: "Acme — ship faster",
  sections: ["navbar", "hero", "feature-grid", "pricing", "faq", "footer"].map((type) => ({
    type,
    props: BLUEPRINTS.get(type)?.example,
  })),
};

const markup = (i: number) =>
  `<section class="grid gap-${(i % 6) + 2} p-${(i % 8) + 1} md:grid-cols-${(i % 3) + 2}">` +
  `<article class="rounded-xl p-6 shadow-md hover:shadow-lg"><h2 class="text-2xl font-bold">Plan ${i}</h2>` +
  `<p class="mt-2 text-muted">Text</p><a class="nb-btn nb-btn--primary mt-4" href="#">Go</a></article></section>`;

const runs: { name: string; calls: number; args: (i: number) => Record<string, unknown> }[] = [
  { name: "generate_css", calls: 200, args: (i) => ({ html: markup(i) }) },
  { name: "build_page", calls: 100, args: () => landing },
  { name: "validate_markup", calls: 50, args: (i) => ({ html: markup(i) }) },
  {
    name: "convert_markup",
    calls: 50,
    args: (i) => ({
      html: `<div class="flex gap-${(i % 4) + 1} p-4 text-gray-600">x</div>`,
      from: "tailwind",
    }),
  },
];

const results: Record<string, ReturnType<typeof stats>> = {};

const cold: number[] = [];
for (let i = 0; i < 5; i++) {
  const { client, ms } = await connect();
  cold.push(ms);
  await client.close();
}
results["cold start"] = stats(cold);

const { client } = await connect();
for (const run of runs) {
  for (let i = 0; i < 5; i++) await client.callTool({ name: run.name, arguments: run.args(i) });
  const times: number[] = [];
  for (let i = 0; i < run.calls; i++) {
    const start = performance.now();
    const r = await client.callTool({ name: run.name, arguments: run.args(i) });
    times.push(performance.now() - start);
    if (r.isError) throw new Error(`${run.name} failed: ${JSON.stringify(r.content)}`);
  }
  results[run.name] = stats(times);
}
await client.close();

const failures: string[] = [];
const rows = Object.entries(results).map(([name, s]) => {
  const target = TARGETS[name] === undefined ? undefined : TARGETS[name] * factor;
  // Cold start is judged on its median (5 spawns); tools on their p95.
  const measured = name === "cold start" ? s.p50 : s.p95;
  const ok = target === undefined || measured < target;
  if (!ok) failures.push(`${name}: ${measured.toFixed(1)} ms ≥ ${target} ms`);
  const verdict = target === undefined ? "—" : `${ok ? "✅" : "❌"} < ${target} ms`;
  return `| ${name} | ${s.n} | ${s.p50.toFixed(1)} | ${s.p95.toFixed(1)} | ${s.max.toFixed(1)} | ${verdict} |`;
});
const table = [
  "### newBrush MCP latency (stdio round trip, ms)",
  "",
  "| | runs | p50 | p95 | max | target |",
  "| --- | ---: | ---: | ---: | ---: | --- |",
  ...rows,
  "",
].join("\n");

process.stdout.write(`${table}\n`);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${table}\n`);
if (process.env.NB_BENCH_OUT)
  writeFileSync(process.env.NB_BENCH_OUT, `${JSON.stringify({ factor, results }, null, 2)}\n`);
if (failures.length) {
  process.stderr.write(`SC-001 targets missed:\n${failures.map((f) => `- ${f}`).join("\n")}\n`);
  process.exit(1);
}
