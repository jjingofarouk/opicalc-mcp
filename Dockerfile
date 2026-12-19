FROM node:20-alpine

LABEL org.opencontainers.image.source="https://github.com/jjingofarouk/opicalc-mcp" \
      org.opencontainers.image.description="OpiCalc MCP server for clinical reference API access" \
      org.opencontainers.image.licenses="MIT"

WORKDIR /app
COPY package.json ./
COPY bin ./bin
COPY src ./src

ENV NODE_ENV=production
ENTRYPOINT ["node", "/app/bin/opicalc-mcp.mjs"]
