# syntax=docker/dockerfile:1
# specs/003 T034 — the newBrush MCP server over HTTP. Build from the repository root:
#   docker build -f packages/mcp/Dockerfile -t newbrush-mcp .
#   docker run -p 8080:8080 -e NEWBRUSH_MCP_API_KEYS=change-me newbrush-mcp
# Endpoints: /mcp (Streamable HTTP), /v1/tools/{name}, /v1/manifest, /healthz.

FROM node:22-alpine AS build
WORKDIR /repo
RUN corepack enable
COPY . .
# The server and every dependency in one file (packages/mcp "bundle"): the runtime image needs no node_modules.
RUN pnpm install --frozen-lockfile --filter . --filter "@newbrush/mcp..." \
 && pnpm turbo run build --filter "@newbrush/mcp" \
 && pnpm --filter @newbrush/mcp bundle

FROM gcr.io/distroless/nodejs22-debian12:nonroot
ARG VERSION=0.0.0
LABEL org.opencontainers.image.title="newbrush-mcp" \
      org.opencontainers.image.description="newBrush MCP server: generate newBrush CSS, pages and components from AI agents." \
      org.opencontainers.image.source="https://github.com/newsignlabs/css-project" \
      org.opencontainers.image.licenses="MIT" \
      org.opencontainers.image.version="${VERSION}" \
      io.modelcontextprotocol.server.name="io.github.newsignlabs/newbrush"
WORKDIR /app
COPY --from=build /repo/packages/mcp/standalone/index.mjs /app/index.mjs
ENV NODE_ENV=production
USER nonroot
EXPOSE 8080
CMD ["index.mjs", "--transport", "http", "--host", "0.0.0.0", "--port", "8080"]
