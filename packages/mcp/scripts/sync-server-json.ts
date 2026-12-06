// specs/003 T035 — keeps server.json (the MCP Registry entry) at the package version. Run after `changeset version`
// (the root "version-packages" script); test/server-json.test.ts fails if the two drift.
import { readFileSync, writeFileSync } from "node:fs";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const file = new URL("../server.json", import.meta.url);
const server = JSON.parse(readFileSync(file, "utf8"));
server.version = pkg.version;
for (const p of server.packages) p.version = pkg.version;
writeFileSync(file, `${JSON.stringify(server, null, 2)}\n`);
