// Runs the HTTP app (transports/http.ts) on Node with @hono/node-server, configured from flags and environment.
import { serve } from "@hono/node-server";
import { getConnInfo } from "@hono/node-server/conninfo";
import { createHttpApp, optionsFromEnv } from "./http.ts";

export async function serveHttp({
  port,
  host,
  env,
}: {
  port: number;
  host: string;
  env: Record<string, string | undefined>;
}): Promise<void> {
  const app = createHttpApp({
    ...optionsFromEnv(env),
    clientId: (c) => getConnInfo(c).remote.address ?? "anonymous",
    log: (e) =>
      process.stderr.write(
        `${e.method} ${e.route} ${e.status} ${e.ms}ms${e.tool ? ` ${e.tool}` : ""}\n`,
      ),
  });
  await new Promise<void>((resolve) => {
    const server = serve({ fetch: app.fetch, port, hostname: host }, (info) => {
      const shown = host.includes(":") ? `[${host}]` : host;
      process.stderr.write(`newbrush-mcp: listening on http://${shown}:${info.port}/mcp\n`);
      resolve();
    });
    const stop = () => server.close(() => process.exit(0));
    process.once("SIGINT", stop);
    process.once("SIGTERM", stop);
  });
}
