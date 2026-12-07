import { readdir, readFile, writeFile } from "node:fs/promises";
import { defineConfig } from "tsup";

/** A bundled stylesheet's source map link, as it appears inside a JS string or template literal. The maps are not shipped, so it goes. */
const CSS_SOURCE_MAP =
  /(?:\\n|\n)\/\*# sourceMappingURL=[\w.-]+\.css\.map \*\/(?:\\n|\n)?(?=['"`])/g;

// The manifest and the newBrush stylesheets are bundled (JSON and CSS as text), so the server needs no files at run
// time: the same build runs from npx, Docker or a Worker.
export default defineConfig({
  entry: {
    index: "src/index.ts",
    server: "src/server.ts",
    http: "src/transports/http.ts",
    "lib/index": "src/lib/index.ts",
  },
  format: ["esm"],
  dts: {
    entry: {
      server: "src/server.ts",
      http: "src/transports/http.ts",
      "lib/index": "src/lib/index.ts",
    },
  },
  clean: true,
  target: "node20",
  platform: "node",
  // Bundled too: the engine, tokens and the small libraries they use. Fewer files to resolve at start-up halves the
  // cold start (scripts/bench-latency.ts); the SDK, zod and hono stay shared dependencies.
  noExternal: [
    "newbrush",
    "@newbrush/engine",
    "@newbrush/tokens",
    "culori",
    "parse5",
    "entities",
    "minisearch",
  ],
  loader: { ".css": "text" },
  async onSuccess() {
    for (const file of await readdir("dist", { recursive: true })) {
      if (!file.endsWith(".js")) continue;
      const path = `dist/${file}`;
      const js = await readFile(path, "utf8");
      const stripped = js.replace(CSS_SOURCE_MAP, "");
      if (stripped !== js) await writeFile(path, stripped);
    }
  },
});
