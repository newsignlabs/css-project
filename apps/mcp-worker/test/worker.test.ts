import { describe, expect, it } from "vitest";
import worker, { type Env, McpShard } from "../src/index.ts";

// specs/003 T033 — the Worker's routing: sessions in Durable Object shards, REST in the Worker. The Durable Object
// namespace is faked in-process (one McpShard per name), so this runs in Node.

function fakeEnv(vars: Partial<Env> = {}) {
  const shards = new Map<string, McpShard>();
  const seen: string[] = [];
  const env: Env = {
    ...vars,
    MCP_SESSIONS: {
      idFromName: (name) => name,
      get: (id) => ({
        fetch: async (request: Request) => {
          const name = id as string;
          seen.push(name);
          if (!shards.has(name)) shards.set(name, new McpShard({}, env));
          return (shards.get(name) as McpShard).fetch(request);
        },
      }),
    },
  };
  return { env, seen };
}

const ACCEPT = "application/json, text/event-stream";
const post = (env: Env, body: unknown, headers: Record<string, string> = {}) =>
  worker.fetch(
    new Request("https://mcp.example/mcp", {
      method: "POST",
      headers: { "content-type": "application/json", accept: ACCEPT, ...headers },
      body: JSON.stringify(body),
    }),
    env,
  );
const initialize = (env: Env, headers: Record<string, string> = {}) =>
  post(
    env,
    {
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-06-18",
        capabilities: {},
        clientInfo: { name: "t", version: "0" },
      },
    },
    headers,
  );

describe("Worker", () => {
  it("opens sessions in a shard and routes them back to it", async () => {
    const { env, seen } = fakeEnv({ NEWBRUSH_MCP_SHARDS: "4" });
    const res = await initialize(env);
    expect(res.status).toBe(200);
    const sid = res.headers.get("mcp-session-id") ?? "";
    const shard = /^(s[0-3])\.[0-9a-f-]{36}$/.exec(sid)?.[1];
    expect(shard).toBeDefined();
    const h = { "mcp-session-id": sid, "mcp-protocol-version": "2025-06-18" };
    await post(env, { jsonrpc: "2.0", method: "notifications/initialized" }, h);
    const list = await post(env, { jsonrpc: "2.0", id: 2, method: "tools/list" }, h);
    expect((await list.json()).result.tools).toHaveLength(10);
    expect(seen).toEqual([shard, shard, shard]);
  });

  it("rejects unknown or malformed session ids without reaching a shard", async () => {
    const { env, seen } = fakeEnv({ NEWBRUSH_MCP_SHARDS: "2" });
    for (const sid of ["s5.00000000-0000-0000-0000-000000000000", "nope", "s0.x"]) {
      const res = await post(
        env,
        { jsonrpc: "2.0", id: 1, method: "tools/list" },
        { "mcp-session-id": sid },
      );
      expect(res.status, sid).toBe(404);
    }
    expect(seen).toEqual([]);
  });

  it("ignores a shard header sent from outside", async () => {
    const { env, seen } = fakeEnv({ NEWBRUSH_MCP_SHARDS: "1" });
    const res = await initialize(env, { "x-newbrush-shard": "evil" });
    expect(res.headers.get("mcp-session-id")).toMatch(/^s0\./);
    expect(seen).toEqual(["s0"]);
  });

  it("serves REST, the manifest and the health check in the Worker, with API keys", async () => {
    const { env, seen } = fakeEnv({ NEWBRUSH_MCP_API_KEYS: "k1" });
    const health = await worker.fetch(new Request("https://mcp.example/healthz"), env);
    expect(await health.json()).toMatchObject({ ok: true });
    const call = (headers: Record<string, string>) =>
      worker.fetch(
        new Request("https://mcp.example/v1/tools/get_component", {
          method: "POST",
          headers: { "content-type": "application/json", ...headers },
          body: JSON.stringify({ name: "card" }),
        }),
        env,
      );
    expect((await call({})).status).toBe(401);
    const card = await (await call({ authorization: "Bearer k1" })).text();
    expect(JSON.parse(card).result.className).toBe("nb-card");
    expect(card).not.toContain("sourceMappingURL"); // the bundle drops stylesheet source map links
    expect((await initialize(env)).status).toBe(401);
    expect(seen).toHaveLength(1); // only the MCP request reached a shard
  });
});
