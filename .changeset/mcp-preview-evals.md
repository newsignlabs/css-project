---
"@newbrush/mcp": minor
---

MCP Apps live preview: `build_page` and `compose_component` link `ui://newbrush/preview`, a self-contained view that
renders the result in an empty-sandbox frame in hosts that support MCP Apps (results are unchanged elsewhere). The
engine, tokens and small libraries are now bundled into the package, which cuts the cold start by about a third
(dependencies: only the SDK, zod and hono). New `bench` (SC-001 latency) and `eval` (SC-003 eval set) scripts.
