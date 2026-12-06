// specs/003 T033 — the newBrush MCP server on Cloudflare Workers. An MCP session spans many requests, and isolates do
// not share memory, so Streamable HTTP sessions (and each session's theme cache) live in Durable Object shards: a new
// session goes to a random shard, which prefixes the session id with its name ("s3.<uuid>"), and every later request
// carrying that id goes back to the same shard. The REST mirror, manifest and health check are stateless and served by
// the Worker itself.
import { createHttpApp, type HttpEnv, optionsFromEnv } from "@newbrush/mcp/http";

/** The parts of the Durable Object API this Worker uses. */
export interface ShardNamespace {
  idFromName(name: string): unknown;
  get(id: unknown): { fetch(request: Request): Promise<Response> };
}

export interface Env extends HttpEnv {
  MCP_SESSIONS: ShardNamespace;
  /** Number of session shards (default 8). */
  NEWBRUSH_MCP_SHARDS?: string;
}

/** Internal header naming the shard a request is for; never accepted from outside. */
const SHARD_HEADER = "x-newbrush-shard";
const SESSION = /^(s\d{1,3})\.[0-9a-f-]{36}$/;

const shardCount = (env: Env) => {
  const n = Number(env.NEWBRUSH_MCP_SHARDS ?? 8);
  return Number.isInteger(n) && n >= 1 && n <= 256 ? n : 8;
};

const notFound = () =>
  Response.json(
    {
      jsonrpc: "2.0",
      error: { code: -32001, message: "Session not found; initialize a new session." },
      id: null,
    },
    { status: 404 },
  );

/** A Durable Object holding the MCP sessions of one shard. */
export class McpShard {
  private app?: ReturnType<typeof createHttpApp>;

  constructor(
    _state: unknown,
    private readonly env: Env,
  ) {}

  fetch(request: Request): Response | Promise<Response> {
    const shard = request.headers.get(SHARD_HEADER) ?? "s0";
    this.app ??= createHttpApp({
      ...optionsFromEnv(this.env),
      sessionIdGenerator: () => `${shard}.${crypto.randomUUID()}`,
    });
    const headers = new Headers(request.headers);
    headers.delete(SHARD_HEADER);
    return this.app.fetch(new Request(request, { headers }));
  }
}

let rest: ReturnType<typeof createHttpApp> | undefined;

export default {
  fetch(request: Request, env: Env): Response | Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname !== "/mcp") {
      rest ??= createHttpApp(optionsFromEnv(env));
      return rest.fetch(request);
    }
    const sid = request.headers.get("mcp-session-id");
    let shard: string;
    if (sid) {
      const name = SESSION.exec(sid)?.[1];
      if (!name || Number(name.slice(1)) >= shardCount(env)) return notFound();
      shard = name;
    } else {
      shard = `s${Math.floor(Math.random() * shardCount(env))}`;
    }
    const headers = new Headers(request.headers);
    headers.set(SHARD_HEADER, shard);
    const stub = env.MCP_SESSIONS.get(env.MCP_SESSIONS.idFromName(shard));
    return stub.fetch(new Request(request, { headers }));
  },
};
