import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { describe, expect, it } from "vitest";
import { PREVIEW_HTML, PREVIEW_MIME_TYPE, PREVIEW_URI } from "../src/apps/preview.ts";
import { createServer } from "../src/server.ts";

// specs/003 T036 (FR-013) — the MCP Apps preview: a ui:// resource linked from build_page and compose_component, with
// tool results identical for clients with and without MCP Apps.

const UI = "io.modelcontextprotocol/ui";

async function connect(withApps: boolean) {
  const [a, b] = InMemoryTransport.createLinkedPair();
  await createServer().connect(a);
  const client = new Client(
    { name: "preview-test", version: "0" },
    {
      capabilities: withApps ? { extensions: { [UI]: { mimeTypes: [PREVIEW_MIME_TYPE] } } } : {},
    },
  );
  await client.connect(b);
  return client;
}

describe("MCP Apps preview", () => {
  it("serves ui://newbrush/preview as an MCP App view", async () => {
    const client = await connect(true);
    const { resources } = await client.listResources();
    const listed = resources.find((r) => r.uri === PREVIEW_URI);
    expect(listed).toMatchObject({ mimeType: PREVIEW_MIME_TYPE });
    const read = await client.readResource({ uri: PREVIEW_URI });
    const [content] = read.contents;
    expect(content).toMatchObject({
      uri: PREVIEW_URI,
      mimeType: PREVIEW_MIME_TYPE,
      text: PREVIEW_HTML,
    });
    expect(content?._meta).toEqual({
      ui: { csp: { connectDomains: [], resourceDomains: [] }, prefersBorder: true },
    });
  });

  it("is self-contained, and frames the output with an empty sandbox", () => {
    expect(PREVIEW_HTML).toMatch(/^<!DOCTYPE html>/);
    expect(PREVIEW_HTML).not.toMatch(/<script[^>]+src=|<link[^>]+href=|https?:\/\/(?!www\.w3)/);
    expect(PREVIEW_HTML).toContain('<iframe id="page" title="newBrush preview" sandbox=""');
    for (const method of [
      "ui/initialize",
      "ui/notifications/initialized",
      "ui/notifications/tool-result",
    ])
      expect(PREVIEW_HTML).toContain(method);
    expect(PREVIEW_HTML).not.toContain("${");
  });

  it("links build_page and compose_component to it", async () => {
    const client = await connect(true);
    const { tools } = await client.listTools();
    const linked = tools.filter(
      (t) => (t._meta?.ui as { resourceUri?: string })?.resourceUri === PREVIEW_URI,
    );
    expect(linked.map((t) => t.name).sort()).toEqual(["build_page", "compose_component"]);
    for (const t of linked) expect(t._meta?.["ui/resourceUri"]).toBe(PREVIEW_URI);
  });

  it("returns identical results to clients with and without MCP Apps", async () => {
    const calls = [
      {
        name: "build_page",
        arguments: { title: "P", sections: [{ type: "hero", props: { title: "Hi" } }] },
      },
      {
        name: "compose_component",
        arguments: { name: "badge", slots: { content: "New" }, withCss: true },
      },
    ];
    const apps = await connect(true);
    const plain = await connect(false);
    for (const call of calls) expect(await apps.callTool(call)).toEqual(await plain.callTool(call));
  });
});
