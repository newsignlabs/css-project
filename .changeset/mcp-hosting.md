---
"@newbrush/mcp": minor
---

Hosting: a Docker image (distroless, non-root, one bundled file; `packages/mcp/Dockerfile`), a Cloudflare Worker with
MCP sessions in Durable Object shards (`apps/mcp-worker`), and `server.json` for the MCP Registry (`mcpName`
`io.github.newsignlabs/newbrush`). `@newbrush/mcp/http` adds `optionsFromEnv` and a `sessionIdGenerator` option.
Bundled stylesheets no longer end with a source map link to a file that is not shipped.
