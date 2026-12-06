import { readFileSync } from "node:fs";
import { Ajv } from "ajv";
import addFormatsModule from "ajv-formats";
import { describe, expect, it } from "vitest";

// specs/003 T035 — server.json, the MCP Registry entry, against the registry's schema (vendored in contracts/registry)
// and the package it describes.

const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const server = read("../server.json");
const pkg = read("../package.json");
const schema = read("../../../specs/003-mcp-css-tool/contracts/registry/server.schema.json");
const addFormats = addFormatsModule as unknown as (ajv: Ajv) => Ajv;

describe("server.json", () => {
  it("matches the MCP Registry schema", () => {
    const ajv = addFormats(new Ajv({ strict: false, allErrors: true }));
    const validate = ajv.compile(schema);
    expect(validate(server), JSON.stringify(validate.errors, null, 2)).toBe(true);
  });

  it("names this package, at its version", () => {
    expect(server.name).toBe(pkg.mcpName);
    expect(server.version).toBe(pkg.version);
    const npm = server.packages.find((p: { registryType: string }) => p.registryType === "npm");
    expect(npm).toMatchObject({ identifier: pkg.name, version: pkg.version });
    for (const p of server.packages) expect(p.version, p.identifier).toBe(pkg.version);
  });

  it("matches the image label the registry checks", () => {
    const dockerfile = readFileSync(new URL("../Dockerfile", import.meta.url), "utf8");
    expect(dockerfile).toContain(`io.modelcontextprotocol.server.name="${server.name}"`);
  });
});
