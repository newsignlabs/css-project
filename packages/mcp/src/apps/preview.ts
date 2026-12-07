// specs/003 T036 (FR-013) — the MCP Apps preview. build_page and compose_component name ui://newbrush/preview in their
// _meta; a host that supports MCP Apps (extension io.modelcontextprotocol/ui, spec 2026-01-26) renders this View in a
// sandboxed iframe and sends it each tool result. The View shows the page or component in a nested iframe with an
// empty sandbox (no scripts, a unique origin), so the preview can do nothing but render. Tool results are unchanged:
// clients without MCP Apps ignore the _meta and get exactly what they always got.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { SERVER_NAME, SERVER_VERSION } from "../manifest.ts";

export const PREVIEW_URI = "ui://newbrush/preview";
export const PREVIEW_MIME_TYPE = "text/html;profile=mcp-app";
/** Tool _meta linking a tool to the preview: the current key and the deprecated flat one older hosts read. */
export const PREVIEW_TOOL_META = {
  ui: { resourceUri: PREVIEW_URI },
  "ui/resourceUri": PREVIEW_URI,
};

// The View's script, as source. It talks JSON-RPC 2.0 to window.parent over postMessage.
const SCRIPT = String.raw`
(() => {
  const frame = document.getElementById("page");
  const status = document.getElementById("status");
  let nextId = 1;
  const pending = new Map();
  const send = (message) => window.parent.postMessage({ jsonrpc: "2.0", ...message }, "*");
  const request = (method, params) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      send({ id, method, params });
    });
  const notify = (method, params) => send({ method, params });
  const show = (text) => {
    status.textContent = text;
    status.hidden = !text;
  };
  const setTheme = (theme) => {
    if (theme === "light" || theme === "dark") document.documentElement.style.colorScheme = theme;
  };

  const documentFor = (result) => {
    const data = result && result.structuredContent;
    if (!data || typeof data.html !== "string") return undefined;
    if (/^\s*<!DOCTYPE html>/i.test(data.html)) return data.html;
    const css = typeof data.css === "string" ? data.css.replace(/<\/style/gi, "<\\/style") : "";
    return "<!DOCTYPE html><html><head><meta charset=\"utf-8\"><meta name=\"color-scheme\" content=\"light dark\">" +
      "<style>" + css + "</style><style>body{padding:1rem}</style></head><body>" + data.html + "</body></html>";
  };
  const errorText = (result) =>
    ((result && result.content) || []).map((c) => (c && c.type === "text" ? c.text : "")).join("\n") ||
    "The tool returned an error.";

  const reportSize = () => {
    const height = Math.ceil(document.documentElement.getBoundingClientRect().height);
    notify("ui/notifications/size-changed", { height });
  };
  // The nested document has a unique origin, so its height cannot be read: pages and components get fixed heights.
  const fit = () => {
    frame.style.height = frame.dataset.kind === "page" ? "640px" : "240px";
    reportSize();
  };

  const render = (result) => {
    if (!result || result.isError) {
      frame.hidden = true;
      frame.removeAttribute("srcdoc");
      show(errorText(result));
      return reportSize();
    }
    const doc = documentFor(result);
    if (!doc) {
      frame.hidden = true;
      show("Nothing to preview.");
      return reportSize();
    }
    frame.dataset.kind = /^\s*<!DOCTYPE html>/i.test(result.structuredContent.html) ? "page" : "component";
    frame.srcdoc = doc;
    frame.hidden = false;
    show("");
    fit();
  };

  window.addEventListener("message", (event) => {
    if (event.source !== window.parent) return;
    const message = event.data;
    if (!message || message.jsonrpc !== "2.0") return;
    if (message.id !== undefined && pending.has(message.id) && !message.method) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      return message.error ? reject(message.error) : resolve(message.result);
    }
    if (message.method === "ui/notifications/tool-input") show("Building the preview…");
    else if (message.method === "ui/notifications/tool-result") render(message.params);
    else if (message.method === "ui/notifications/tool-cancelled") show("Cancelled.");
    else if (message.method === "ui/notifications/host-context-changed") setTheme(message.params && message.params.theme);
    else if (message.method === "ui/resource-teardown" && message.id !== undefined) send({ id: message.id, result: {} });
    else if (message.id !== undefined && message.method)
      send({ id: message.id, error: { code: -32601, message: "Method not found: " + message.method } });
  });

  window.addEventListener("resize", reportSize);
  request("ui/initialize", {
    protocolVersion: "2026-01-26",
    appInfo: { name: "__NB_SERVER_NAME__-preview", version: "__NB_SERVER_VERSION__" },
    appCapabilities: {},
  })
    .then((result) => {
      setTheme(result && result.hostContext && result.hostContext.theme);
      notify("ui/notifications/initialized", {});
      reportSize();
    })
    .catch(() => show("This host did not accept the preview."));
  show("Waiting for a newBrush result…");
})();
`;

/** The View: one self-contained document with no network access. */
export const PREVIEW_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>newBrush preview</title>
<style>
  :root { color-scheme: light dark; font: 14px/1.5 system-ui, sans-serif; }
  body { margin: 0; }
  #status { margin: 0; padding: 0.75rem 1rem; color: GrayText; white-space: pre-wrap; }
  iframe { display: block; width: 100%; border: 0; background: Canvas; }
  [hidden] { display: none; }
</style>
</head>
<body>
<p id="status" role="status"></p>
<iframe id="page" title="newBrush preview" sandbox="" referrerpolicy="no-referrer" hidden></iframe>
<script>${SCRIPT.replace("__NB_SERVER_NAME__", SERVER_NAME).replace("__NB_SERVER_VERSION__", SERVER_VERSION)}</script>
</body>
</html>
`;

export function registerPreview(server: McpServer): void {
  server.registerResource(
    "preview",
    PREVIEW_URI,
    {
      title: "newBrush preview",
      description:
        "MCP Apps view: renders build_page and compose_component results in a sandboxed frame (no scripts, no network)",
      mimeType: PREVIEW_MIME_TYPE,
      _meta: { ui: { csp: { connectDomains: [], resourceDomains: [] }, prefersBorder: true } },
    },
    (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: PREVIEW_MIME_TYPE,
          text: PREVIEW_HTML,
          _meta: { ui: { csp: { connectDomains: [], resourceDomains: [] }, prefersBorder: true } },
        },
      ],
    }),
  );
}
